import { supabaseAdmin } from '../supabase';

export interface Store {
  id: string;
  name: string;
  code: string;
  address: string;
  city: string;
  state: string;
  lat: number | null;
  lng: number | null;
  phone: string | null;
  email: string | null;
  is_active: boolean;
  remittance_percentage: number;
  created_at: string;
  updated_at: string;
}

export class StoreService {
  /**
   * Get all active stores
   */
  static async getStores(): Promise<Store[]> {
    const { data, error } = await supabaseAdmin
      .from('stores')
      .select('*')
      .order('name', { ascending: true });

    if (error) {
      throw new Error(`Failed to fetch stores: ${error.message}`);
    }

    return data || [];
  }

  /**
   * Get store by ID
   */
  static async getStoreById(id: string): Promise<Store | null> {
    const { data, error } = await supabaseAdmin
      .from('stores')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') return null;
      throw new Error(`Failed to fetch store: ${error.message}`);
    }

    return data;
  }

  /**
   * Create a new store (Super Admin or Store Admin)
   */
  static async createStore(input: Omit<Store, 'id' | 'created_at' | 'updated_at'>): Promise<Store> {
    let lat = input.lat;
    let lng = input.lng;

    if ((!lat || !lng) && process.env.GOOGLE_MAPS_API_KEY) {
      try {
        const addressQuery = encodeURIComponent(`${input.address}, ${input.city}, ${input.state}, Nigeria`);
        const res = await fetch(`https://maps.googleapis.com/maps/api/geocode/json?address=${addressQuery}&key=${process.env.GOOGLE_MAPS_API_KEY}`);
        const geoData = await res.json();
        if (geoData.results && geoData.results.length > 0) {
          const location = geoData.results[0].geometry.location;
          lat = location.lat;
          lng = location.lng;
        }
      } catch (err) {
        console.error('Geocoding store address failed:', err);
      }
    }

    const { data, error } = await supabaseAdmin
      .from('stores')
      .insert({
        ...input,
        lat: lat || 9.0765, // Default Abuja latitude fallback
        lng: lng || 7.3986, // Default Abuja longitude fallback
        updated_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to create store: ${error.message}`);
    }

    return data;
  }

  /**
   * Consistent Order-to-Store Proximity Routing Algorithm:
   * 1. Checks if customer has a previously mapped store from past orders.
   * 2. Uses Google Geocoding API if coordinates are missing.
   * 3. Calculates Haversine proximity distance to find the nearest store branch.
   */
  static async findNearestStore(addressDetails?: {
    customerId?: string;
    addressId?: string;
    fullAddress?: string;
    lat?: number;
    lng?: number;
    city?: string;
    state?: string;
    /** Skip this branch — used by "try another store" rerouting. */
    excludeStoreId?: string;
  }): Promise<Store | null> {
    const stores = await this.getStores();
    const activeStores = stores.filter(
      (s) => s.is_active && s.id !== addressDetails?.excludeStoreId
    );

    if (activeStores.length === 0) return null;

    // 1. Address-Specific Memory: Check if customer has an existing order for this EXACT address
    if (addressDetails?.customerId && addressDetails?.addressId) {
      const { data: sameAddressOrder } = await supabaseAdmin
        .from('orders')
        .select('store_id')
        .eq('customer_id', addressDetails.customerId)
        .eq('address_id', addressDetails.addressId)
        .not('store_id', 'is', null)
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (sameAddressOrder?.store_id) {
        const mappedStore = activeStores.find((s) => s.id === sameAddressOrder.store_id);
        if (mappedStore) return mappedStore;
      }
    }

    // Default flagship store (Abuja)
    let nearestStore = activeStores[0];
    let targetLat = addressDetails?.lat;
    let targetLng = addressDetails?.lng;

    // 2. Geocode address string if coordinates not directly available
    if ((!targetLat || !targetLng) && addressDetails?.fullAddress) {
      const geo = await this.geocodeAddress(addressDetails.fullAddress);
      if (geo) {
        targetLat = geo.lat;
        targetLng = geo.lng;
      }
    }

    // 3. Calculate exact Haversine distance
    if (targetLat && targetLng) {
      let minDistance = Infinity;

      for (const store of activeStores) {
        if (store.lat && store.lng) {
          const distance = this.calculateHaversineDistance(
            targetLat,
            targetLng,
            store.lat,
            store.lng
          );
          if (distance < minDistance) {
            minDistance = distance;
            nearestStore = store;
          }
        }
      }
      return nearestStore;
    }

    // 4. Fallback: match by city/state
    if (addressDetails?.city) {
      const cityMatch = activeStores.find(
        (s) => s.city.toLowerCase() === addressDetails.city?.toLowerCase()
      );
      if (cityMatch) return cityMatch;
    }

    return nearestStore;
  }

  /**
   * Resolve which store branch should serve a customer's catalogue.
   *
   * Uses the explicit store id when provided (the app already resolved it via
   * `/api/stores/nearest`); otherwise falls back to the customer's default
   * address — its persisted `store_id`, or a fresh nearest-store match that is
   * written back so later requests stay cheap.
   */
  static async resolveStoreForCustomer(
    userId: string,
    explicitStoreId?: string | null
  ): Promise<string | null> {
    if (explicitStoreId) return explicitStoreId;

    const { data: address } = await supabaseAdmin
      .from('addresses')
      .select('id, store_id, address_line1, city, state')
      .eq('user_id', userId)
      .order('is_default', { ascending: false })
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!address) return null;
    if (address.store_id) return address.store_id;

    const nearest = await this.findNearestStore({
      fullAddress: `${address.address_line1}, ${address.city}, ${address.state}`,
      city: address.city,
      state: address.state,
    });

    if (nearest) {
      const { error } = await supabaseAdmin
        .from('addresses')
        .update({ store_id: nearest.id })
        .eq('id', address.id);
      if (error) {
        console.warn('Failed to persist routed store on address:', error.message);
      }
      return nearest.id;
    }

    return null;
  }

  /**
   * Straight-line distance (km) between a delivery address and a store branch.
   * Geocodes the address text when coordinates are not supplied; returns null
   * when either side cannot be located.
   */
  static async distanceToStoreKm(
    addressDetails: {
      fullAddress?: string;
      lat?: number;
      lng?: number;
      city?: string;
      state?: string;
    },
    store: { lat: number | null; lng: number | null }
  ): Promise<number | null> {
    if (!store.lat || !store.lng) return null;

    let lat = addressDetails.lat;
    let lng = addressDetails.lng;

    if ((!lat || !lng) && addressDetails.fullAddress) {
      const geo = await this.geocodeAddress(addressDetails.fullAddress);
      if (geo) {
        lat = geo.lat;
        lng = geo.lng;
      }
    }

    if (!lat || !lng) return null;

    const km = this.calculateHaversineDistance(lat, lng, store.lat, store.lng);
    return Math.round(km * 10) / 10;
  }

  /** Google Geocoding lookup; null when unconfigured or no match. */
  private static async geocodeAddress(
    fullAddress: string
  ): Promise<{ lat: number; lng: number } | null> {
    if (!process.env.GOOGLE_MAPS_API_KEY) return null;
    try {
      const addressQuery = encodeURIComponent(`${fullAddress}, Nigeria`);
      const res = await fetch(
        `https://maps.googleapis.com/maps/api/geocode/json?address=${addressQuery}&key=${process.env.GOOGLE_MAPS_API_KEY}`
      );
      const geo = await res.json();
      if (geo.results && geo.results.length > 0) {
        const location = geo.results[0].geometry.location;
        return { lat: location.lat, lng: location.lng };
      }
    } catch (geoErr) {
      console.warn('Geocoding delivery address failed:', geoErr);
    }
    return null;
  }

  /**
   * Haversine distance formula between two lat/lng points in kilometers
   */
  private static calculateHaversineDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Earth radius in km
    const dLat = this.deg2rad(lat2 - lat1);
    const dLon = this.deg2rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.deg2rad(lat1)) * Math.cos(this.deg2rad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private static deg2rad(deg: number): number {
    return deg * (Math.PI / 180);
  }

  /**
   * Calculate weekly remittances for a store based on paid/delivered transactions
   */
  static async calculateStoreRemittance(storeId: string, startDate?: string, endDate?: string): Promise<{
    store_id: string;
    transaction_count: number;
    total_sales_kobo: number;
    remittance_percentage: number;
    remittance_amount_kobo: number;
  }> {
    const store = await this.getStoreById(storeId);
    if (!store) throw new Error('Store not found');

    let query = supabaseAdmin
      .from('orders')
      .select('total_kobo')
      .eq('store_id', storeId)
      .in('status', ['delivered', 'paid']);

    if (startDate) query = query.gte('created_at', startDate);
    if (endDate) query = query.lte('created_at', endDate);

    const { data: orders, error } = await query;
    if (error) throw new Error(`Failed to calculate store remittance: ${error.message}`);

    const transactionCount = orders?.length || 0;
    const totalSalesKobo = (orders || []).reduce((sum, o) => sum + o.total_kobo, 0);
    const percentage = store.remittance_percentage || 5.0;
    const remittanceAmountKobo = Math.round((totalSalesKobo * percentage) / 100);

    return {
      store_id: storeId,
      transaction_count: transactionCount,
      total_sales_kobo: totalSalesKobo,
      remittance_percentage: percentage,
      remittance_amount_kobo: remittanceAmountKobo,
    };
  }
}
