import { NextRequest, NextResponse } from 'next/server';
import { getAuthContext, requireCustomer } from '@/server/auth';
import { supabaseAdmin } from '@/server/supabase';
import { StoreService } from '@/server/services';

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
        stores:store_id (
          id,
          name,
          code
        ),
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

    // Role & Store Scoping
    if (auth.role === 'customer') {
      const verifiedAuth = requireCustomer(auth);
      query = query.eq('customer_id', verifiedAuth.userId);
    } else if (['admin', 'attendant'].includes(auth.role) && auth.storeId) {
      query = query.eq('store_id', auth.storeId);
    } else if (auth.role === 'super_admin' && storeIdParam && storeIdParam !== 'all') {
      query = query.eq('store_id', storeIdParam);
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
    const { order_id, subject, category, description, priority, store_id } = body;

    if (!subject) {
      return NextResponse.json({ error: 'Subject is required' }, { status: 400 });
    }

    // Determine target store branch for this ticket
    let targetStoreId = store_id || null;

    if (!targetStoreId && order_id) {
      const { data: order } = await supabaseAdmin
        .from('orders')
        .select('store_id')
        .eq('id', order_id)
        .single();
      if (order?.store_id) targetStoreId = order.store_id;
    }

    if (!targetStoreId) {
      // Lookup customer's default address store_id
      const { data: defaultAddress } = await supabaseAdmin
        .from('addresses')
        .select('store_id')
        .eq('user_id', verifiedAuth.userId)
        .eq('is_default', true)
        .maybeSingle();

      if (defaultAddress?.store_id) {
        targetStoreId = defaultAddress.store_id;
      } else {
        // Fallback to flagship store
        const stores = await StoreService.getStores();
        if (stores.length > 0) targetStoreId = stores[0].id;
      }
    }

    // Generate readable ticket number
    const ticketNumber = `TKT-${Math.floor(100000 + Math.random() * 900000)}`;

    const { data: ticket, error: ticketError } = await supabaseAdmin
      .from('support_tickets')
      .insert({
        ticket_number: ticketNumber,
        order_id: order_id || null,
        customer_id: verifiedAuth.userId,
        store_id: targetStoreId,
        subject,
        category: category || 'general_chat',
        description: description || subject,
        priority: priority || 'medium',
        status: 'open',
      })
      .select()
      .single();

    if (ticketError) {
      console.error('Error creating support ticket:', ticketError);
      return NextResponse.json({ error: 'Failed to create support ticket' }, { status: 500 });
    }

    // Save the opening message so it appears as the first chat message.
    // The RPC is the only writer; on failure we verify nothing was actually
    // inserted (RPC errors can be ambiguous) before retrying once via a
    // direct insert, so a message can never be duplicated.
    if (ticket && (description || subject)) {
      const openingMessage = description || subject;
      const { error: rpcError } = await supabaseAdmin.rpc('insert_support_message_bypass_triggers', {
        p_ticket_id: ticket.id,
        p_sender_id: verifiedAuth.userId,
        p_sender_role: 'customer',
        p_message: openingMessage,
        p_attachment_url: null,
        p_is_internal: false,
      });

      if (rpcError) {
        console.warn('Initial support message RPC failed:', rpcError);
        const { count } = await supabaseAdmin
          .from('support_messages')
          .select('id', { count: 'exact', head: true })
          .eq('ticket_id', ticket.id);

        if (!count) {
          const { error: insertError } = await supabaseAdmin
            .from('support_messages')
            .insert({
              ticket_id: ticket.id,
              sender_id: verifiedAuth.userId,
              sender_role: 'customer',
              message: openingMessage,
              is_internal: false,
            });
          if (insertError) {
            console.error('Failed to insert initial support message:', insertError);
          }
        }
      }
    }

    return NextResponse.json({ ticket }, { status: 201 });
  } catch (error: any) {
    console.error('Support ticket creation error:', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
