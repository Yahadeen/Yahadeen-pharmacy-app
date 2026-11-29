/**
 * Resolves the store branch serving the user's default address, plus how many
 * products that branch actually has mapped — so screens can tell "this store's
 * inventory is empty" apart from "your search matched nothing".
 */
import { useAsync } from './useAsync';
import { data } from '@/src/lib/data';

export type RoutedStoreInfo = {
  storeId: string | null;
  storeName: string | null;
  /** Total products mapped to the branch (unfiltered). */
  productCount: number;
  /** Straight-line km between the default address and the branch, when known. */
  distanceKm: number | null;
};

export function useRoutedStore() {
  return useAsync<RoutedStoreInfo>(async () => {
    const nearest = await data.nearestStore().catch(() => null);
    if (!nearest?.store) {
      return { storeId: null, storeName: null, productCount: 0, distanceKm: null };
    }
    const page = await data.products({ store_id: nearest.store.id, page_size: 1 });
    return {
      storeId: nearest.store.id,
      storeName: nearest.store.name,
      productCount: page.total,
      distanceKm: nearest.distance_km ?? null,
    };
  }, []);
}
