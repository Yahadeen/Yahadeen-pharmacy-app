import { NextRequest, NextResponse } from 'next/server';
import { getAuthContext } from '@/server/auth';
import { AddressService, StoreService } from '@/server/services';
import { supabaseAdmin } from '@/server/supabase';
import type { Store } from '@/server/services/store.service';

function toPublicStore(store: Store) {
  return {
    id: store.id,
    name: store.name,
    code: store.code,
    address: store.address,
    city: store.city,
    state: store.state,
    phone: store.phone,
    email: store.email,
    is_active: store.is_active,
  };
}

/**
 * GET /api/stores/nearest?address_id=…
 *
 * Resolves which active store branch serves the caller's selected address.
 * Uses the address's persisted `store_id` when present, otherwise runs the
 * proximity algorithm (order memory → geocoding → Haversine → city match) and
 * saves the result back onto the address so checkout stays consistent.
 */
export async function GET(request: NextRequest) {
  try {
    const auth = await getAuthContext(request);
    if (!auth) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const addressIdParam = searchParams.get('address_id');
    // "Try another branch": skip this store and take the next nearest one.
    const excludeStoreId = searchParams.get('exclude_store_id') || undefined;

    let address = null;
    if (addressIdParam) {
      address = await AddressService.getAddressById(addressIdParam);
      if (!address) {
        return NextResponse.json({ error: 'Address not found' }, { status: 404 });
      }
      const isOwner = address.user_id === auth.userId;
      const isStaff = auth.role === 'admin' || auth.role === 'super_admin';
      if (!isOwner && !isStaff) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }
    } else {
      const addresses = await AddressService.getAddresses(auth.userId);
      address = addresses.find((a) => a.is_default) ?? addresses[0] ?? null;
    }

    if (!address) {
      return NextResponse.json({ store: null, address_id: null });
    }

    let store: Store | null = null;

    // A persisted mapping is reused unless the caller asked to skip it.
    if (address.store_id && address.store_id !== excludeStoreId) {
      const mapped = await StoreService.getStoreById(address.store_id);
      if (mapped?.is_active) store = mapped;
    }

    if (!store) {
      const nearest = await StoreService.findNearestStore({
        fullAddress: `${address.address_line1}, ${address.city}, ${address.state}`,
        city: address.city,
        state: address.state,
        excludeStoreId,
      });
      store = nearest;

      if (nearest && nearest.id !== address.store_id) {
        const { error } = await supabaseAdmin
          .from('addresses')
          .update({ store_id: nearest.id })
          .eq('id', address.id);
        if (error) {
          console.warn('Failed to persist routed store on address:', error.message);
        }
      }
    }

    const distanceKm = store
      ? await StoreService.distanceToStoreKm(
          {
            fullAddress: `${address.address_line1}, ${address.city}, ${address.state}`,
            city: address.city,
            state: address.state,
          },
          store
        )
      : null;

    return NextResponse.json({
      store: store ? toPublicStore(store) : null,
      address_id: address.id,
      distance_km: distanceKm,
    });
  } catch (error: any) {
    console.error('Error resolving nearest store:', error);
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: 500 }
    );
  }
}
