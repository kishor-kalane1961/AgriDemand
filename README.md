# AgriDemand AI

Smart farmer and agricultural shop management. The application uses React and TypeScript, Spring Boot, MySQL, and JWT authentication.

## Local configuration

Use Java 17 for the backend, a running local MySQL server, and Node.js 20.19+ on the 20.x line or 22.12+ for the frontend.

Keep backend settings in `backend/.env`. Retain the existing file if it is already configured. For a new checkout, run this from the repository root in PowerShell.

```powershell
if (-not (Test-Path backend/.env)) {
    Copy-Item backend/.env.example backend/.env
}
```

Replace the placeholders with the existing local MySQL credentials and JWT signing key. Use Java properties syntax with one `KEY=value` per line and enter values without surrounding quotes. Spring loads `backend/.env` when the `local` profile is active and the working directory is the repository root or `backend/`. Operating system environment variables can override file values. Git ignores the actual credential file.

| Setting | Purpose |
| --- | --- |
| `DB_USERNAME`, `DB_PASSWORD` | Required MySQL account credentials. |
| `JWT_SECRET` | Required Base64-encoded HMAC signing key with at least 32 decoded bytes. Reuse the existing key so previously issued tokens can still be verified. |
| `DB_URL` | JDBC URL. Defaults to `jdbc:mysql://localhost:3306/agridemand_db`. |
| `JWT_EXPIRATION_MS` | Access-token lifetime. Defaults to 24 hours. |
| `PORT` | Backend port. Defaults to `8080` with the local profile bound to loopback. |
| `CORS_ALLOWED_ORIGINS` | Comma-separated frontend origins. Defaults to localhost and 127.0.0.1 on port 5173. |
| `VITE_API_BASE_URL` | Frontend-only API origin in `frontend/.env`. Use `http://localhost:8080` for local development. An empty value uses the frontend origin. API paths already include `/api`. |

## Start on Windows

From the repository root, start the backend in a PowerShell terminal.

```powershell
Set-Location backend
mvn spring-boot:run
```

If Maven is unavailable on your PATH, use the included wrapper from `backend/`.

```powershell
.\mvnw.cmd spring-boot:run
```

The Maven run goal defaults to `local` and loads `backend/.env`. To select another profile, run `mvn "-Dspring-boot.run.profiles=your-profile" spring-boot:run`. Packaged deployments select their own profiles through Spring Boot's runtime configuration.

In a separate PowerShell terminal at the repository root, start the frontend.

```powershell
Set-Location frontend
npm ci
npm run dev
```

Open `http://localhost:5173/login`. A request to `http://localhost:8080/api/auth/session` before login should return HTTP 401. After login, the same endpoint accepts the bearer token and returns the account identity.

Run `npm run build` from `frontend/` to type-check and create the production bundle. The production host should serve the application's HTML entry point for direct dashboard routes.

## Start from VS Code

Open the repository root with the Debugger for Java extension available. Open **Run and Debug**, select **AgriDemand Backend (local)**, and press **F5**. The shared launch configuration starts the backend from `backend/` and activates the `local` profile. Use either the VS Code launch or the PowerShell backend command for port 8080.

## Phase 3 profiles and accounts

Phase 3 adds two nullable MySQL columns through the existing Hibernate `ddl-auto=update` configuration.

| Table | Column | Type |
| --- | --- | --- |
| `farmer_profiles` | `irrigation_type` | `VARCHAR(50)` |
| `shop_profiles` | `verification_notes` | `VARCHAR(500)` |

Both profiles retain their existing one-to-one links to `users.id`. Crop records retain the existing foreign key to `users.id`. Shop verification decisions and account activation are separate. Shop Owners must be approved and enabled to sign in or use protected APIs. An administrator can make a verification decision for a pending shop. Editing shop details preserves the verification decision, and deactivation does not remove any records.

## Phase 4 catalog and inventory

Hibernate creates two additive tables via the existing `ddl-auto=update` configuration. `product_categories` stores unique category names. `products` stores catalog details, prices, expiry dates and inventory quantities, with foreign keys to `product_categories.id` and `shop_profiles.id`. The catalog and inventory share the product row. Categories in use cannot be deleted.

Start by adding a category from **Admin → Categories**. Shop owners can manage their own products and stock from **Products**, **Inventory**, **Low Stock**, and **Expiry Tracking**. Farmers can browse the catalog and open product details. Expired products stay in inventory for review and are excluded from the farmer catalog.

## Integration tests

Set `AGRIDEMAND_TEST_DB_URL`, `AGRIDEMAND_TEST_DB_USERNAME`, and `AGRIDEMAND_TEST_DB_PASSWORD` for a disposable MySQL schema on loopback whose name ends in `_test`. Run `mvnw.cmd test` from `backend/`. Integration tests are skipped without the isolated datasource and generate their own JWT signing key and synthetic accounts.

## Email, password recovery, and support

Use the official Gmail account `agridemand207@gmail.com`. Enable 2-Step Verification and generate a Gmail App Password. In the Git-ignored `backend/.env`, set `APP_MAIL_ENABLED=true`, `MAIL_USERNAME=agridemand207@gmail.com`, `MAIL_APP_PASSWORD` to the App Password without spaces, and `APP_FRONTEND_URL` to the browser-facing frontend URL. The local profile reads this file. Deployments can supply the same environment variables directly. The application uses `smtp.gmail.com:587` with required STARTTLS. [Gmail SMTP settings](https://support.google.com/mail/answer/7104828) · [Google App Passwords](https://support.google.com/accounts/answer/185833)

The additive schema includes `users.session_version`, status and language metadata on `contact_messages`, and the `password_recovery`, `password_rate_limits`, and `contact_replies` tables. Obtain approval before starting this backend against an existing non-test schema. The existing Hibernate `ddl-auto=update` setting applies the additive changes at startup. Legacy JWTs remain valid for unchanged accounts until expiry. Password updates invalidate all JWTs for that account.

For a manual check, use approved test recipient addresses. Register a Farmer and a Shop Owner and check the welcome messages. Submit Contact Support and verify the acknowledgement, then use **Admin → Support messages** to search, reply, and resolve it. From login, request an OTP and reset the password, then check that the old password and any existing session are rejected. Use **Settings → Change password** for each role. Try both site languages and a narrow viewport.

Email sends happen after commit in a bounded in-process queue. Admin reply history shows queued, sent, or failed delivery. A restart can interrupt queued delivery, and SMTP acceptance does not confirm inbox delivery. Password endpoint limits use the connection IP and hashed email, so clients behind a shared reverse proxy may share its IP limit.
