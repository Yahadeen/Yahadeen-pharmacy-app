import { NextRequest, NextResponse } from 'next/server';
import { getAuthContext, requireAdmin } from '@/server/auth';
import { ReportService } from '@/server/services';

export async function GET(request: NextRequest) {
  try {
    const auth = await getAuthContext(request);
    const verifiedAuth = requireAdmin(auth);

    const { searchParams } = new URL(request.url);
    const storeIdParam = searchParams.get('store_id');
    const storeIdFilter = verifiedAuth.role === 'super_admin'
      ? (storeIdParam && storeIdParam !== 'all' ? storeIdParam : undefined)
      : (verifiedAuth.storeId || undefined);

    const stats = await ReportService.getOverviewStats(storeIdFilter);

    return NextResponse.json(stats);
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (error.message === 'Forbidden') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    console.error('Error fetching admin stats:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
