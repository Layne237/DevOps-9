import { ScreenPlaceholder } from '../../components/ScreenPlaceholder';

// Owner: SONG

export function OnboardingPage() {
  return (
    <ScreenPlaceholder
      title="Onboarding"
      owner="SONG"
      stitch="agrolink_onboarding"
      requirements="FR-A01"
    />
  );
}

export function LoginPage() {
  return (
    <ScreenPlaceholder title="Log in" owner="SONG" stitch="agrolink_login" requirements="FR-A02" />
  );
}

export function SignUpPage() {
  return (
    <ScreenPlaceholder
      title="Create your account"
      owner="SONG"
      stitch="agrolink_sign_up"
      requirements="FR-A01"
    />
  );
}

export function OtpPage() {
  return (
    <ScreenPlaceholder
      title="Verify your phone"
      owner="SONG"
      stitch="agrolink_otp_verification"
      requirements="FR-A01"
    />
  );
}
