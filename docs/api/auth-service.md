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

## Still to build
`POST /auth/login`, `POST /auth/refresh` (FR-A02), `GET/PATCH /users/me` (FR-A03), `GET /users/:id`.
