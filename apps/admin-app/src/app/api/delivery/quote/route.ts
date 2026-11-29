import { NextRequest, NextResponse } from 'next/server';
import { getAuthContext, requireCustomer } from '@/server/auth';
import { AddressService, StoreService } from '@/server/services';
import { supabaseAdmin } from '@/server/supabase';
import { FREE_DELIVERY_THRESHOLD_KOBO, DELIVERY_BASE_FEE_KOBO, DELIVERY_PER_KM_KOBO, DELIVERY_FEE_MAX_DISTANCE_KM, FAR_STORE_DISTANCE_KM } from '@pharmago/shared';

export async function GET(request: NextRequest) {
  try {
    const auth = await getAuthContext(request);
    const verifiedAuth = requireCustomer(auth);

    const { searchParams } = new URL(request.url);
    const addressId = searchParams.get('address_id');
    const subtotalKobo = searchParams.get('subtotal_kobo');

    if (!addressId || !subtotalKobo) {
      return NextResponse.json(
        { error: 'Missing required parameters: address_id and subtotal_kobo' },
        { status: 400 }
      );
    }

    const subtotal = parseInt(subtotalKobo, 10);
    if (isNaN(subtotal) || subtotal < 0) {
      return NextResponse.json(
        { error: 'Invalid subtotal_kobo value' },
        { status: 400 }
      );
    }

    const address = await AddressService.getAddressById(addressId);
    if (!address) {
      return NextResponse.json(
        { error: 'Address not found' },
        { status: 404 }
      );
    }

    if (address.user_id !== verifiedAuth.userId && verifiedAuth.role !== 'admin' && verifiedAuth.role !== 'super_admin') {
      return NextResponse.json(
        { error: 'Forbidden' },
        { status: 403 }
      );
    }

    // Determine store for this address
    let storeId = (address as any).store_id;
    if (!storeId) {
      const nearestStore = await StoreService.findNearestStore({
        fullAddress: `${address.address_line1}, ${address.city}, ${address.state}`,
        city: address.city,
        state: address.state,
      });
      if (nearestStore) storeId = nearestStore.id;
    }

    // Check for store-specific delivery fee rule
    let baseFeeKobo = DELIVERY_BASE_FEE_KOBO;
    let perKmKobo = DELIVERY_PER_KM_KOBO;
    let thresholdKobo = FREE_DELIVERY_THRESHOLD_KOBO;
    let storeName: string | null = null;
    let storeCoords: { lat: number | null; lng: number | null } | null = null;

    if (storeId) {
      const { data: store } = await supabaseAdmin
        .from('stores')
        .select('name, lat, lng')
        .eq('id', storeId)
        .maybeSingle();
      storeName = store?.name ?? null;
      storeCoords = store ? { lat: store.lat, lng: store.lng } : null;

      const { data: storeFee } = await supabaseAdmin
        .from('delivery_fees')
        .select('*')
        .eq('store_id', storeId)
        .eq('is_active', true)
        .maybeSingle();

      if (storeFee) {
        baseFeeKobo = (storeFee.base_fee_naira || 500) * 100;
        perKmKobo = (storeFee.fee_per_km_naira || 120) * 100;
        thresholdKobo = (storeFee.free_delivery_threshold_naira || 50000) * 100;
      }
    }

    // Real distance to the fulfilling branch; 5km dispatch radius as fallback.
    const realDistanceKm = storeCoords
      ? await StoreService.distanceToStoreKm(
          {
            fullAddress: `${address.address_line1}, ${address.city}, ${address.state}`,
            city: address.city,
            state: address.state,
          },
          storeCoords
        )
      : null;
    const distanceKm = realDistanceKm ?? 5;

    let feeKobo = 0;
    if (subtotal < thresholdKobo) {
      // Intercity legs are priced out to a cap so the per-km rate stays sane.
      const feeDistanceKm = Math.min(distanceKm, DELIVERY_FEE_MAX_DISTANCE_KM);
      feeKobo = baseFeeKobo + Math.round(feeDistanceKm * perKmKobo);
    }

    // Far branches cannot promise a same-day ETA — the app shows a long-lead warning instead.
    const etaMinutes = distanceKm > FAR_STORE_DISTANCE_KM ? null : Math.max(15, Math.round(distanceKm * 10));

    const quote = {
      distance_km: distanceKm,
      fee_kobo: feeKobo,
      free_reason: subtotal >= thresholdKobo ? `Free over ₦${(thresholdKobo / 100).toLocaleString()}` : null,
      eta_minutes: etaMinutes,
      store_id: storeId || null,
      store_name: storeName,
    };

    return NextResponse.json(quote);
  } catch (error: any) {
    console.error('Error fetching delivery quote:', error);
    if (error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    if (error.message === 'Forbidden') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
