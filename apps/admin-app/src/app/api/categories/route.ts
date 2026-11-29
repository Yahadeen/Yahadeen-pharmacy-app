import { NextRequest, NextResponse } from 'next/server';
import { getAuthContext } from '@/server/auth';
import { CategoryService, StoreService } from '@/server/services';

/** Matches no store — unrouted customers get no categories. */
const NO_STORE = '00000000-0000-0000-0000-000000000000';

export async function GET(request: NextRequest) {
  try {
    const auth = await getAuthContext(request).catch(() => null);
    const { searchParams } = new URL(request.url);
    const activeOnly = searchParams.get('active') === 'true';

    const storeIdParam = searchParams.get('store_id');
    const safeStoreParam = storeIdParam && storeIdParam !== 'all' &&
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(storeIdParam)
      ? storeIdParam
      : undefined;

    let storeIdFilter: string | undefined;
    if (auth?.role === 'super_admin') {
      storeIdFilter = safeStoreParam;
    } else if (auth?.role === 'customer') {
      storeIdFilter = (await StoreService.resolveStoreForCustomer(auth.userId, safeStoreParam)) ?? NO_STORE;
    } else {
      storeIdFilter = auth?.storeId || undefined;
    }

    const categories = await CategoryService.getCategories(activeOnly, storeIdFilter);
    return NextResponse.json(categories);
  } catch (error) {
    console.error('Error fetching categories:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await getAuthContext(request);
    if (!auth || (auth.role !== 'admin' && auth.role !== 'super_admin')) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const category = await CategoryService.createCategory(body, auth);

    return NextResponse.json(category, { status: 201 });
  } catch (error) {
    console.error('Error creating category:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
