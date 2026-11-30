import { NextRequest, NextResponse } from 'next/server';
import { getAuthContext, requireStaff } from '@/server/auth';
import { InventoryService } from '@/server/services';
import { supabaseAdmin } from '@/server/supabase';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ productId: string }> }
) {
  try {
    const auth = await getAuthContext(request);
    const verifiedAuth = requireStaff(auth);

    const { productId } = await params;
    const { searchParams } = new URL(request.url);
    const limit = searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : 50;

    // Store-scoped staff cannot read movement history for another branch's
    // exclusive products (shared/global products remain visible to all).
    if (verifiedAuth.storeId) {
      const { data: product } = await supabaseAdmin
        .from('products')
        .select('store_id')
        .eq('id', productId)
        .maybeSingle();
      if (product?.store_id && product.store_id !== verifiedAuth.storeId) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
    }

    const movements = await InventoryService.getStockMovements(productId, limit);

    return NextResponse.json(movements);
  } catch (error: any) {
    console.error('Error fetching stock movements:', error);
    if (error.message === 'Forbidden') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
