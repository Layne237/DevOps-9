# auth-service API

Owner: `song`. Base path through the gateway: `/api/auth/...` (direct: `http://localhost:3001/auth/...`).
Errors follow `docs/api/README.md`: `{ "error": { "code": "...", "message": "..." } }`.
Validation errors (400) use code `VALIDATION_ERROR` and add a `details` array.

## Registration flow (FR-A01)

1. `POST /auth/register` creates an **unverified** account and sends a 6-digit code by SMS.
2. `POST /auth/otp/verify` with that code verifies the phone. This publishes `user.registered`.
3. If the SMS didn't arrive: `POST /auth/otp/resend` (at most once every 60 s). Only the newest code works.

Rules: the code expires after **5 minutes**, and each code allows **5 attempts**. Only bcrypt hashes of the
password and the code are stored. ADMIN accounts can't self-register.

---

### `POST /auth/register`

| Field | Type | Rules |
|---|---|---|
| `phone` | string | E.164 Cameroon: `+237` + 9 digits starting with 2 or 6 (`+2376XXXXXXXX`) |
| `fullName` | string | 2–100 characters |
| `role` | string | `SELLER` or `BUYER` (case-insensitive). `ADMIN` is refused |
| `town` | string | 2–80 characters |
| `password` | string | 8–72 characters |
| `language` | string, optional | `EN` or `FR` (default `FR`); language of the SMS |

Any other field is refused (400).

```http
POST /auth/register
Content-Type: application/json

{ "phone": "+237670000001", "fullName": "Awa Ngono", "role": "SELLER",
  "town": "Bafoussam", "password": "secret123", "language": "FR" }
```

`201 Created`
```json
{ "userId": "9b9ca707-3b81-4403-8e2e-123af4a14e41", "phone": "+237670000001", "verified": false }
```

| Status | `error.code` | When |
|---|---|---|
| 400 | `VALIDATION_ERROR` | invalid phone, short password, role `ADMIN`, unknown field… |
| 409 | `PHONE_ALREADY_REGISTERED` | an account already exists for this phone |

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "role must be SELLER or BUYER",
             "details": ["role must be SELLER or BUYER"] } }
```

---

### `POST /auth/otp/verify`

```http
POST /auth/otp/verify
Content-Type: application/json

{ "phone": "+237670000001", "code": "482913" }
```

`200 OK`
```json
{ "userId": "9b9ca707-3b81-4403-8e2e-123af4a14e41", "phone": "+237670000001", "verified": true }
```

| Status | `error.code` | When |
|---|---|---|
| 400 | `VALIDATION_ERROR` | phone not E.164 or code not 6 digits |
| 400 | `OTP_INVALID` | wrong code (the message says how many attempts are left), no active code, or unknown phone |
| 400 | `OTP_EXPIRED` | the code is older than 5 minutes (doesn't count as an attempt) |
| 409 | `ALREADY_VERIFIED` | the account is already verified (also covers a code that was already used) |
| 429 | `OTP_TOO_MANY_ATTEMPTS` | 5 wrong attempts on this code; ask for a new one |

```json
{ "error": { "code": "OTP_INVALID", "message": "Invalid verification code, 4 attempt(s) left" } }
```

---

### `POST /auth/otp/resend`

```http
POST /auth/otp/resend
Content-Type: application/json

{ "phone": "+237670000001" }
```

`200 OK`
```json
{ "phone": "+237670000001", "expiresInSeconds": 300 }
```

| Status | `error.code` | When |
|---|---|---|
| 400 | `VALIDATION_ERROR` | phone not E.164 |
| 404 | `USER_NOT_FOUND` | no account for this phone |
| 409 | `ALREADY_VERIFIED` | nothing to verify |
| 429 | `OTP_RESEND_TOO_SOON` | less than 60 s since the last code (the message gives the wait in seconds) |

---

## Sessions (FR-A02)

- **Access token**: a JWT (HS256, secret `JWT_SECRET`) valid for 15 min (`JWT_ACCESS_TTL_SECONDS`).
  Claims: `sub` (user id), `role` (`SELLER` | `BUYER` | `ADMIN`), `phone`, `iat`, `exp`.
  Send it as `Authorization: Bearer <accessToken>`.
- **Refresh token**: an opaque random string valid for 30 days (`REFRESH_TOKEN_TTL_DAYS`). Only its SHA-256 is stored.
  Every `/auth/refresh` **rotates** it: the old one is revoked and a new one is returned. Presenting a revoked
  token again counts as theft: **all** sessions of the user are revoked and they must log in again.
- A suspended user can't log in or refresh, and `GET /auth/verify` (so the gateway) refuses their existing access token on the
  very next request: it checks the user's current status and role by primary key.

### `POST /auth/login`

```http
POST /auth/login
Content-Type: application/json

{ "phone": "+237670000001", "password": "secret123" }
```

`200 OK`
```json
{
  "tokenType": "Bearer",
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9…",
  "expiresIn": 900,
  "refreshToken": "kq3V0yH2m3o6m0Qf4l6pD3uWJ5c2xS7bZ9aT1eR8nYw",
  "refreshExpiresAt": "2026-12-31T10:00:00.000Z",
  "user": { "id": "9b9ca707-…", "phone": "+237670000001", "fullName": "Awa Ngono",
            "role": "SELLER", "town": "Bafoussam", "language": "FR" }
}
```

| Status | `error.code` | When |
|---|---|---|
| 400 | `VALIDATION_ERROR` | phone not E.164, empty password |
| 401 | `INVALID_CREDENTIALS` | wrong password **or** unknown phone (same answer on purpose) |
| 403 | `ACCOUNT_NOT_VERIFIED` | the OTP was never confirmed |
| 403 | `ACCOUNT_SUSPENDED` | suspended by an admin |

### `POST /auth/refresh`

```http
POST /auth/refresh
Content-Type: application/json

{ "refreshToken": "kq3V0yH2m3o6m0Qf4l6pD3uWJ5c2xS7bZ9aT1eR8nYw" }
```

`200 OK`: same shape as login, without `user`. **Store the new `refreshToken`; the old one no longer works.**

| Status | `error.code` | When |
|---|---|---|
| 401 | `REFRESH_TOKEN_INVALID` | unknown token |
| 401 | `REFRESH_TOKEN_EXPIRED` | older than 30 days |
| 401 | `REFRESH_TOKEN_REUSED` | token already used or logged out; every session of the user is now closed |
| 403 | `ACCOUNT_SUSPENDED` | the user was suspended |

### `POST /auth/logout`

```http
POST /auth/logout
Content-Type: application/json

{ "refreshToken": "kq3V0yH2m3o6m0Qf4l6pD3uWJ5c2xS7bZ9aT1eR8nYw" }
```

`204 No Content`. This is idempotent: an unknown or already revoked token also returns 204. The access token stays valid
until it expires, so the client should delete it.

### `GET /auth/verify` (for the gateway)

Checks the access token. The NGINX gateway calls it with `auth_request` (branch `FR-A02-gateway-jwt`).

```http
GET /auth/verify
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9…
```

`200 OK` with the headers `X-User-Id`, `X-User-Role` and `X-User-Phone`, and the body
`{ "userId": "9b9ca707-…", "role": "SELLER", "phone": "+237670000001" }`.

| Status | `error.code` | When |
|---|---|---|
| 401 | `TOKEN_MISSING` | no `Authorization: Bearer …` header |
| 401 | `TOKEN_INVALID` | bad signature, malformed, or expired |
| 401 | `TOKEN_INVALID` | the user no longer exists |
| 403 | `ACCOUNT_SUSPENDED` | the user was suspended after the token was issued |
| 403 | `ACCOUNT_NOT_VERIFIED` | the account isn't verified |

`X-User-Role` is the user's **current** role from the database. Every error response of auth-service also carries
an `X-Error-Code` header with the same code as the body, which the gateway relays.

### Protecting a route inside auth-service

```ts
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
@Get('admin-only')
handler(@Req() req: AuthenticatedRequest) { /* req.user = { userId, role, phone } */ }
```
A missing or invalid token returns 401. A role that isn't allowed returns 403 `FORBIDDEN_ROLE`.

## Profiles (FR-A03)

Every route needs `Authorization: Bearer <accessToken>` from an active, verified user. Through the gateway, `/api/users/*` is protected too.
Errors: `401 TOKEN_MISSING|TOKEN_INVALID`, `403 ACCOUNT_SUSPENDED|ACCOUNT_NOT_VERIFIED` (see `GET /auth/verify`).

### `GET /users/me`

`200 OK`
```json
{ "id": "9b9ca707-…", "phone": "+237670000001", "fullName": "Awa Ngono", "role": "SELLER",
  "town": "Bafoussam", "language": "FR", "verified": true, "status": "ACTIVE",
  "createdAt": "2026-11-30T10:00:00.000Z", "updatedAt": "2026-12-01T08:12:00.000Z" }
```

### `PATCH /users/me`

| Field | Rules |
|---|---|
| `fullName` | optional, 2–100 characters |
| `town` | optional, 2–80 characters |
| `language` | optional, `EN` or `FR` (case-insensitive) |

`phone`, `role`, `verified` and `status` **can't** be changed here (400 `VALIDATION_ERROR`, "… should not exist").
Changing the phone needs a new OTP flow (not built yet). Role and status are admin actions (FR-AD01).

```http
PATCH /users/me
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9…
Content-Type: application/json

{ "town": "Dschang", "language": "EN" }
```

`200 OK`: the updated profile, in the same shape as `GET /users/me`.

| Status | `error.code` | When |
|---|---|---|
| 400 | `VALIDATION_ERROR` | invalid value, or a field that can't be changed |
| 400 | `NOTHING_TO_UPDATE` | empty body |

### `GET /users/:id`

The public profile of any user, for any signed-in user (e.g. a buyer looking at a seller). **It doesn't include the phone number.**

`200 OK`
```json
{ "id": "9b9ca707-…", "fullName": "Awa Ngono", "role": "SELLER", "town": "Bafoussam",
  "memberSince": "2026-11-30T10:00:00.000Z" }
```

| Status | `error.code` | When |
|---|---|---|
| 400 | `VALIDATION_ERROR` | `id` isn't a UUID |
| 404 | `USER_NOT_FOUND` | no such user |

## Still to build
Phone number change (with OTP); admin actions on users are FR-AD01 (admin-service).
