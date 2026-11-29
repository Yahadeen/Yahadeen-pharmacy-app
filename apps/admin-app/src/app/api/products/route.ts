import { NextRequest, NextResponse } from 'next/server';
import { getAuthContext, requireAdmin, requireStaff } from '@/server/auth';
import { ProductService, StoreService } from '@/server/services';

/** Matches no store — used to return an empty catalogue for unrouted customers. */
const NO_STORE = '00000000-0000-0000-0000-000000000000';

export async function GET(request: NextRequest) {
  try {
    const auth = await getAuthContext(request).catch(() => null);
    const { searchParams } = new URL(request.url);

    const categoryParam = searchParams.get('category_id') || searchParams.get('category');
    const pageParam = searchParams.get('page');
    const pageSizeParam = searchParams.get('page_size');

    const storeIdParam = searchParams.get('store_id');
    const safeStoreParam = storeIdParam && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(storeIdParam)
      ? storeIdParam
      : undefined;

    let storeIdFilter: string | undefined;
    if (auth?.role === 'super_admin') {
      storeIdFilter = safeStoreParam;
    } else if (auth?.role === 'customer') {
      // Customers are always scoped to their routed branch — resolved
      // server-side from the default address when the param is absent, so a
      // missing client param can never leak other stores' products. No routed
      // store means an empty catalogue, not the whole marketplace.
      storeIdFilter = (await StoreService.resolveStoreForCustomer(auth.userId, safeStoreParam)) ?? NO_STORE;
    } else {
      storeIdFilter = auth?.storeId || undefined;
    }

    const limit = searchParams.get('limit') ? parseInt(searchParams.get('limit')!) :
                 pageSizeParam ? parseInt(pageSizeParam!) : undefined;
    const offset = searchParams.get('offset') ? parseInt(searchParams.get('offset')!) :
                 pageParam && pageSizeParam ? (parseInt(pageParam!) - 1) * parseInt(pageSizeParam!) : undefined;

    const filters = {
      category_id: categoryParam && categoryParam !== 'undefined' ? categoryParam : undefined,
      search: searchParams.get('search') || searchParams.get('q') || undefined,
      is_active: searchParams.get('is_active') === 'true' ? true :
                 searchParams.get('is_active') === 'false' ? false : undefined,
      in_stock_only: searchParams.get('in_stock_only') === 'true' ? true : undefined,
      limit,
      offset,
      sort: searchParams.get('sort') || undefined,
      store_id: storeIdFilter || undefined,
    };

    const products = await ProductService.getProducts(filters);

    if (limit !== undefined && offset !== undefined) {
      return NextResponse.json({
        items: products,
        total: products.length,
        page: pageParam ? parseInt(pageParam!) : 1,
        page_size: limit,
      });
    }

    if (searchParams.has('q') || searchParams.has('category') || searchParams.has('in_stock_only') || searchParams.has('sort')) {
      return NextResponse.json({
        items: products,
        total: products.length,
        page: 1,
        page_size: products.length,
      });
    }

    return NextResponse.json(products);
  } catch (error: any) {
    console.error('Error fetching products:', error);
    if (error.message === 'Unauthorized' || error.message === 'Forbidden') {
      return NextResponse.json({ error: error.message }, { status: error.message === 'Unauthorized' ? 401 : 403 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await getAuthContext(request);
    const verifiedAuth = requireAdmin(auth);

    const body = await request.json();
    const product = await ProductService.createProduct(body, verifiedAuth);

    return NextResponse.json(product, { status: 201 });
  } catch (error: any) {
    console.error('Error creating product:', error);
    if (error.message === 'Forbidden') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
