import { supabaseAdmin } from '../supabase';
import { AuthContext } from '../auth';
import { StoreService } from './store.service';

export interface Address {
  id: string;
  user_id: string;
  full_name: string;
  phone?: string;
  address_line1: string;
  address_line2?: string;
  city: string;
  state: string;
  postal_code?: string;
  country: string;
  is_default: boolean;
  store_id?: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateAddressInput {
  user_id: string;
  full_name: string;
  phone?: string;
  address_line1: string;
  address_line2?: string;
  city: string;
  state: string;
  postal_code?: string;
  country?: string;
  is_default?: boolean;
}

export interface UpdateAddressInput {
  full_name?: string;
  phone?: string;
  address_line1?: string;
  address_line2?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  country?: string;
  is_default?: boolean;
}

export class AddressService {
  /**
   * Get all addresses for a user
   */
  static async getAddresses(userId: string): Promise<Address[]> {
    const { data, error } = await supabaseAdmin
      .from('addresses')
      .select('*')
      .eq('user_id', userId)
      .order('is_default', { ascending: false })
      .order('created_at', { ascending: false });

    if (error) {
      throw new Error(`Failed to fetch addresses: ${error.message}`);
    }

    return data;
  }

  /**
   * Get a single address by ID
   */
  static async getAddressById(id: string): Promise<Address | null> {
    const { data, error } = await supabaseAdmin
      .from('addresses')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null;
      }
      throw new Error(`Failed to fetch address: ${error.message}`);
    }

    return data;
  }

  /**
   * Get default address for a user
   */
  static async getDefaultAddress(userId: string): Promise<Address | null> {
    const { data, error } = await supabaseAdmin
      .from('addresses')
      .select('*')
      .eq('user_id', userId)
      .eq('is_default', true)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null;
      }
      throw new Error(`Failed to fetch default address: ${error.message}`);
    }

    return data;
  }

  /**
   * Create a new address and automatically route/assign nearest store
   */
  static async createAddress(input: CreateAddressInput, auth: AuthContext): Promise<Address> {
    if (auth.userId !== input.user_id && auth.role !== 'admin' && auth.role !== 'super_admin') {
      throw new Error('Forbidden');
    }

    let assignedStoreId = null;
    try {
      const fullAddress = `${input.address_line1}, ${input.city}, ${input.state}`;
      const nearestStore = await StoreService.findNearestStore({
        fullAddress,
        city: input.city,
        state: input.state,
      });
      if (nearestStore) {
        assignedStoreId = nearestStore.id;
      }
    } catch (err) {
      console.warn('Failed to assign nearest store to address:', err);
    }

    const { data, error } = await supabaseAdmin
      .from('addresses')
      .insert({
        user_id: input.user_id,
        full_name: input.full_name,
        phone: input.phone,
        address_line1: input.address_line1,
        address_line2: input.address_line2,
        city: input.city,
        state: input.state,
        postal_code: input.postal_code,
        country: input.country || 'Nigeria',
        is_default: input.is_default || false,
        store_id: assignedStoreId,
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to create address: ${error.message}`);
    }

    return data;
  }

  /**
   * Update an address and re-validate store routing if location fields change
   */
  static async updateAddress(
    id: string,
    input: UpdateAddressInput,
    auth: AuthContext
  ): Promise<Address> {
    const address = await this.getAddressById(id);
    if (!address) {
      throw new Error('Address not found');
    }

    if (auth.userId !== address.user_id && auth.role !== 'admin' && auth.role !== 'super_admin') {
      throw new Error('Forbidden');
    }

    let assignedStoreId = address.store_id;
    if (input.address_line1 || input.city || input.state) {
      try {
        const line1 = input.address_line1 || address.address_line1;
        const city = input.city || address.city;
        const state = input.state || address.state;
        const fullAddress = `${line1}, ${city}, ${state}`;
        const nearestStore = await StoreService.findNearestStore({
          fullAddress,
          city,
          state,
        });
        if (nearestStore) {
          assignedStoreId = nearestStore.id;
        }
      } catch (err) {
        console.warn('Failed to re-assign store on address update:', err);
      }
    }

    const { data, error } = await supabaseAdmin
      .from('addresses')
      .update({
        ...input,
        store_id: assignedStoreId,
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to update address: ${error.message}`);
    }

    return data;
  }

  /**
   * Delete an address
   */
  static async deleteAddress(id: string, auth: AuthContext): Promise<void> {
    const address = await this.getAddressById(id);
    if (!address) {
      throw new Error('Address not found');
    }

    if (auth.userId !== address.user_id && auth.role !== 'admin' && auth.role !== 'super_admin') {
      throw new Error('Forbidden');
    }

    const { error } = await supabaseAdmin
      .from('addresses')
      .delete()
      .eq('id', id);

    if (error) {
      throw new Error(`Failed to delete address: ${error.message}`);
    }
  }

  /**
   * Set address as default
   */
  static async setDefaultAddress(id: string, auth: AuthContext): Promise<Address> {
    const address = await this.getAddressById(id);
    if (!address) {
      throw new Error('Address not found');
    }

    if (auth.userId !== address.user_id && auth.role !== 'admin' && auth.role !== 'super_admin') {
      throw new Error('Forbidden');
    }

    // Unset all default addresses for this user
    await supabaseAdmin
      .from('addresses')
      .update({ is_default: false })
      .eq('user_id', address.user_id);

    // Set this one as default
    const { data, error } = await supabaseAdmin
      .from('addresses')
      .update({ is_default: true })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to set default address: ${error.message}`);
    }

    return data;
  }

  static calculateDeliveryFee(
    address: Address,
    storeLat: number,
    storeLng: number,
    baseFeeKobo: number,
    perKmKobo: number
  ): number {
    return baseFeeKobo;
  }
}
