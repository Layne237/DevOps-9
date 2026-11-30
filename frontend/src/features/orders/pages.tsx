import { ScreenPlaceholder } from '../../components/ScreenPlaceholder';

// Owner: KEGNE

export function PlaceOrderPage() {
  return (
    <ScreenPlaceholder
      title="Place order"
      owner="KEGNE"
      stitch="place_order_agrolink"
      requirements="FR-B04"
    />
  );
}

export function OrderConfirmationPage() {
  return (
    <ScreenPlaceholder
      title="Order sent"
      owner="KEGNE"
      stitch="order_confirmation_agrolink"
      requirements="FR-B04"
    />
  );
}

export function MyOrdersPage() {
  return (
    <ScreenPlaceholder
      title="My orders"
      owner="KEGNE"
      stitch="my_orders_ratings_agrolink"
      requirements="FR-B04, FR-B05"
    />
  );
}
