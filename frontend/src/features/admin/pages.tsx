import { ScreenPlaceholder } from '../../components/ScreenPlaceholder';

// Owner: SONG

export function AdminDashboardPage() {
  return (
    <ScreenPlaceholder
      title="Admin dashboard"
      owner="SONG"
      stitch="agrolink_admin_dashboard_operations_escrow"
      requirements="FR-AD02"
    />
  );
}

export function AdminUsersPage() {
  return (
    <ScreenPlaceholder
      title="Users and verification"
      owner="SONG"
      stitch="agrolink_admin_users_management_verification"
      requirements="FR-AD01"
    />
  );
}

export function AdminModerationPage() {
  return (
    <ScreenPlaceholder
      title="Content moderation"
      owner="SONG"
      stitch="agrolink_admin_content_moderation_dispute_queue"
      requirements="FR-AD03"
    />
  );
}
