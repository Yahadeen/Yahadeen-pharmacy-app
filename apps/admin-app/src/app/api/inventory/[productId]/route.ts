import { NextRequest, NextResponse } from 'next/server';
import { getAuthContext, requireStaff } from '@/server/auth';
import { InventoryService } from '@/server/services';
import { ProductService } from '@/server/services';
import { supabaseAdmin } from '@/server/supabase';

/** Shared (global) products are stockable by any branch; exclusives only by theirs. */
async function productInStaffScope(productId: string, storeId: string | null | undefined): Promise<boolean> {
  if (!storeId) return true;
  const { data: product } = await supabaseAdmin
    .from('products')
    .select('store_id')
    .eq('id', productId)
    .maybeSingle();
  return !product?.store_id || product.store_id === storeId;
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ productId: string }> }
) {
  try {
    const auth = await getAuthContext(request);
    const verifiedAuth = requireStaff(auth);

    const body = await request.json();
    const { productId } = await params;

    if (!(await productInStaffScope(productId, verifiedAuth.storeId))) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    await InventoryService.updateStock(
      { product_id: productId, ...body },
      verifiedAuth
    );

    // Return the updated product with stock information
    const updatedProduct = await ProductService.getProductById(productId);

    return NextResponse.json(updatedProduct);
  } catch (error: any) {
    console.error('Error updating inventory:', error);
    if (error.message === 'Forbidden') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
