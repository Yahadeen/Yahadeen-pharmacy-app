import { NextRequest, NextResponse } from 'next/server';
import { getAuthContext } from '@/server/auth';
import { NotificationService } from '@/server/services';

export async function GET(request: NextRequest) {
  try {
    const auth = await getAuthContext(request);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const storeIdParam = searchParams.get('store_id');
    const storeIdFilter = auth.role === 'super_admin' && storeIdParam && storeIdParam !== 'all'
      ? storeIdParam
      : undefined;

    const count = await NotificationService.getUnreadCount(auth.userId, auth, storeIdFilter);

    return NextResponse.json({ count });
  } catch (error) {
    console.error('Error fetching unread count:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
