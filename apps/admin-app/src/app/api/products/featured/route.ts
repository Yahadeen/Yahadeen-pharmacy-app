import { NextRequest, NextResponse } from 'next/server';
import { getAuthContext } from '@/server/auth';
import { ProductService, StoreService } from '@/server/services';

/** Matches no store — unrouted customers get an empty rail, not the marketplace. */
const NO_STORE = '00000000-0000-0000-0000-000000000000';

export async function GET(request: NextRequest) {
  try {
    const auth = await getAuthContext(request).catch(() => null);
    const storeIdParam = new URL(request.url).searchParams.get('store_id') || undefined;

    let storeId = storeIdParam || undefined;
    if (auth?.role === 'customer') {
      storeId = (await StoreService.resolveStoreForCustomer(auth.userId, storeIdParam)) ?? NO_STORE;
    }

    // Get featured products (products with quantity > 0, limit to 6)
    const products = await ProductService.getProducts({ is_active: true, store_id: storeId });

    // Sort by quantity (higher stock = more popular) and take top 6
    const featured = products
      .filter((p) => (p as any).quantity > 0)
      .sort((a, b) => (b as any).quantity - (a as any).quantity)
      .slice(0, 6);

    return NextResponse.json(featured);
  } catch (error) {
    console.error('Error fetching featured products:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
