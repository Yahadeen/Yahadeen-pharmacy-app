import { NextRequest, NextResponse } from 'next/server';
import { getAuthContext, requireCustomer } from '@/server/auth';
import { supabaseAdmin } from '@/server/supabase';

export async function GET(request: NextRequest) {
  try {
    const auth = await getAuthContext(request);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');
    const priority = searchParams.get('priority');
    const order_id = searchParams.get('order_id');
    const storeIdParam = searchParams.get('store_id');

    let query = supabaseAdmin
      .from('support_tickets')
      .select(`
        *,
        orders:order_id (
          code,
          total_kobo,
          status,
          store_id,
          stores (
            name,
            code
          )
        ),
        customer:customer_id (
          id,
          full_name,
          email,
          phone
        ),
        attendant:attendant_id (
          id,
          full_name,
          email
        ),
        messages:support_messages (
          id,
          message,
          sender_id,
          sender_role,
          created_at
        )
      `)
      .order('created_at', { ascending: false });

    // Filter by user role & store scoping
    if (auth.role === 'customer') {
      const verifiedAuth = requireCustomer(auth);
      query = query.eq('customer_id', verifiedAuth.userId);
    } else if (['admin', 'attendant'].includes(auth.role) && auth.storeId) {
      const { data: storeOrders } = await supabaseAdmin
        .from('orders')
        .select('id')
        .eq('store_id', auth.storeId);
      const storeOrderIds = (storeOrders || []).map((o) => o.id);
      if (storeOrderIds.length > 0) {
        query = query.in('order_id', storeOrderIds);
      } else {
        return NextResponse.json({ tickets: [] });
      }
    } else if (auth.role === 'super_admin') {
      if (storeIdParam && storeIdParam !== 'all') {
        const { data: storeOrders } = await supabaseAdmin
          .from('orders')
          .select('id')
          .eq('store_id', storeIdParam);
        const storeOrderIds = (storeOrders || []).map((o) => o.id);
        if (storeOrderIds.length > 0) {
          query = query.in('order_id', storeOrderIds);
        } else {
          return NextResponse.json({ tickets: [] });
        }
      }
    }

    if (status && status !== 'all') {
      query = query.eq('status', status);
    }
    if (priority) {
      query = query.eq('priority', priority);
    }
    if (order_id) {
      query = query.eq('order_id', order_id);
    }

    const { data: tickets, error } = await query;

    if (error) {
      console.error('Error fetching support tickets:', error);
      return NextResponse.json({ error: 'Failed to fetch support tickets' }, { status: 500 });
    }

    return NextResponse.json({ tickets: tickets || [] });
  } catch (error: any) {
    console.error('Support tickets error:', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await getAuthContext(request);
    const verifiedAuth = requireCustomer(auth);

    const body = await request.json();
    const { order_id, subject, category, description, priority } = body;

    if (!order_id || !subject) {
      return NextResponse.json({ error: 'Order ID and subject are required' }, { status: 400 });
    }

    const { data: order, error: orderError } = await supabaseAdmin
      .from('orders')
      .select('id, customer_id')
      .eq('id', order_id)
      .single();

    if (orderError || !order) {
      return NextResponse.json({ error: 'Order not found' }, { status: 404 });
    }

    if (order.customer_id !== verifiedAuth.userId) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { data: ticket, error: ticketError } = await supabaseAdmin
      .from('support_tickets')
      .insert({
        order_id,
        customer_id: verifiedAuth.userId,
        subject,
        category: category || 'order_issue',
        description,
        priority: priority || 'medium',
      })
      .select()
      .single();

    if (ticketError) {
      console.error('Error creating support ticket:', ticketError);
      return NextResponse.json({ error: 'Failed to create support ticket' }, { status: 500 });
    }

    return NextResponse.json({ ticket }, { status: 201 });
  } catch (error: any) {
    console.error('Support ticket creation error:', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
