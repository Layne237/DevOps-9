import { ScreenPlaceholder } from '../../components/ScreenPlaceholder';

// Owner: ATANGA

export function MarketplacePage() {
  return (
    <ScreenPlaceholder
      title="Marketplace"
      owner="ATANGA"
      stitch="marketplace_agrolink_cameroon"
      requirements="FR-B01, FR-B07"
    />
  );
}

export function SearchPage() {
  return (
    <ScreenPlaceholder
      title="Search results"
      owner="ATANGA"
      stitch="search_results_filters_agrolink"
      requirements="FR-B01"
    />
  );
}

export function ProductDetailPage() {
  return (
    <ScreenPlaceholder
      title="Product detail"
      owner="ATANGA"
      stitch="product_detail_foumbot_tomatoes"
      requirements="FR-B02"
    />
  );
}

export function AddProductPage() {
  return (
    <ScreenPlaceholder
      title="List your harvest"
      owner="ATANGA"
      stitch="sell_produce_list_harvest"
      requirements="FR-S01"
    />
  );
}

export function MyListingsPage() {
  return (
    <ScreenPlaceholder
      title="My listings"
      owner="ATANGA"
      stitch="seller_products_my_listings"
      requirements="FR-S02, FR-S03"
    />
  );
}
