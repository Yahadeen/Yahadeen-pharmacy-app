import { NextRequest, NextResponse } from 'next/server';
import { getAuthContext } from '@/server/auth';
import { StoreService } from '@/server/services/store.service';

export async function GET(request: NextRequest) {
  try {
    const auth = await getAuthContext(request);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const stores = await StoreService.getStores();
    return NextResponse.json(stores);
  } catch (error: any) {
    console.error('Error fetching stores:', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = await getAuthContext(request);
    if (!auth || !['super_admin', 'admin'].includes(auth.role)) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    const body = await request.json();
    const { name, code, address, city, state, lat, lng, phone, email, remittance_percentage } = body;

    if (!name || !code || !address || !city || !state) {
      return NextResponse.json({ error: 'Missing required store fields' }, { status: 400 });
    }

    const store = await StoreService.createStore({
      name,
      code: code.toUpperCase(),
      address,
      city,
      state,
      lat: lat ? parseFloat(lat) : null,
      lng: lng ? parseFloat(lng) : null,
      phone: phone || null,
      email: email || null,
      is_active: true,
      remittance_percentage: remittance_percentage ? parseFloat(remittance_percentage) : 5.0,
    });

    return NextResponse.json(store, { status: 201 });
  } catch (error: any) {
    console.error('Error creating store:', error);
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
