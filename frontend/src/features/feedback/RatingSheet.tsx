import { ScreenPlaceholder } from '../../components/ScreenPlaceholder';

// Owner: HERMINE
// Rating sheet shown from the History tab of My orders (features/orders, owner KEGNE),
// which will embed this component. Posts to POST /api/feedback/ratings (feedback-service).

export function RatingSheet() {
  return (
    <ScreenPlaceholder
      title="Rate this order"
      owner="HERMINE"
      stitch="my_orders_ratings_agrolink"
      requirements="FR-B05"
    />
  );
}
