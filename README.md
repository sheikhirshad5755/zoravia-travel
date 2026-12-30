# Wanderly Travel — Full-Stack Java + React Application

Wanderly Travel is a travel booking web app built with a **React 19 + TypeScript + Vite + Tailwind CSS v4** frontend and a **Spring Boot 3.5 (Java 21) + Gradle Wrapper** backend designed for **Firebase Cloud Firestore** (with an automatic in-memory fallback profile for local development).

## Project Structure

```text
wanderly-travel/
├── src/                        # Existing React frontend (preserved UI)
│   ├── api/bookings.ts         # Typed REST client for /api/bookings
│   ├── components/             # UI components (MyBookingsDrawer wired to backend API)
│   ├── App.tsx                 # Loads/persists bookings via Spring Boot API
│   ├── data.ts                 # Mock destinations & search listings (Phase 1 scope)
│   └── types.ts                # Shared frontend types
├── vite.config.ts              # Vite dev server with /api -> http://localhost:8080 proxy
├── package.json                # Frontend dependencies (unused AI Studio packages removed)
└── backend/                    # Spring Boot 3.5.16 + Gradle 9.6.0 (Java 21)
    ├── build.gradle.kts
    ├── gradlew / gradlew.bat
    ├── .env.example
    ├── .gitignore              # Blocks service account JSON keys & .env secrets
    └── src/
        ├── main/java/com/wanderly/backend/
        │   ├── config/         # FirebaseConfig (@Profile("firestore")), CorsConfig
        │   ├── controller/     # BookingController, HealthController
        │   ├── service/        # BookingService (validation, 7% tax, checkout logic)
        │   ├── repository/     # BookingRepository interface + InMemory & Firestore implementations
        │   ├── model/          # Booking, BookingStatus, SearchTab
        │   ├── dto/            # Request/response records & ApiErrorResponse
        │   └── exception/      # Domain exceptions & GlobalExceptionHandler
        ├── main/resources/     # application.yml, application-local.yml, application-firestore.yml
        └── test/java/          # Unit & MockMvc integration tests
```

## Prerequisites

- **JDK 21** (e.g., `C:\Users\USER\.jdks\jbr-21.0.11`)
- **Node.js & npm** (for the React frontend)
- *(Optional)* A **Firebase project** with Cloud Firestore enabled and a service account JSON key

## Running Locally (In-Memory Mode — No Firebase Key Needed)

### 1. Start the Spring Boot Backend

On Windows PowerShell:

```powershell
cd backend
$env:JAVA_HOME = "C:\Users\USER\.jdks\jbr-21.0.11"
.\gradlew.bat bootRun
```

The backend runs on **`http://localhost:8080`** using the default `local` profile (`InMemoryBookingRepository`, pre-seeded with the 2 sample trips).

Verify health:

```powershell
Invoke-RestMethod http://localhost:8080/api/health
```

Expected response:

```json
{ "status": "UP", "storageMode": "in-memory", "firebaseInitialized": false }
```

### 2. Start the React Frontend

In a second terminal at the project root:

```powershell
npm install
npm run dev
```

Open **`http://localhost:3000`**. Requests to `/api/*` are proxied automatically to `http://localhost:8080` by Vite (and CORS is also enabled for `http://localhost:3000` and `http://127.0.0.1:3000`).

## Connecting Firebase Cloud Firestore

When your Firebase project is ready:

1. In Firebase Console, go to **Build → Firestore Database** and create a database.
2. Go to **Project Settings → Service Accounts → Generate new private key**.
3. Save the downloaded JSON key **outside the Git repository** (never commit it!). `backend/.gitignore` already blocks `*firebase-adminsdk*.json`, `service-account*.json`, `.env`, and `secrets/`.
4. Lock down direct client Firestore rules since all traffic goes through Spring Boot Admin SDK:
   ```text
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /{document=**} {
         allow read, write: if false;
       }
     }
   }
   ```
5. Start the backend with the `firestore` profile:

```powershell
cd backend
$env:JAVA_HOME = "C:\Users\USER\.jdks\jbr-21.0.11"
$env:SPRING_PROFILES_ACTIVE = "firestore"
$env:FIREBASE_CREDENTIALS_PATH = "C:\path\outside\repo\service-account.json"
$env:FIREBASE_PROJECT_ID = "your-firebase-project-id"
.\gradlew.bat bootRun
```

You can also use Google's standard `GOOGLE_APPLICATION_CREDENTIALS` environment variable instead of `FIREBASE_CREDENTIALS_PATH`.

## Running Backend Tests

```powershell
cd backend
$env:JAVA_HOME = "C:\Users\USER\.jdks\jbr-21.0.11"
.\gradlew.bat test
```

## Booking REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Service health, active storage mode, Firebase status |
| `GET` | `/api/bookings` | Fetch all bookings (newest first) |
| `GET` | `/api/bookings/{id}` | Fetch a single booking by ID (`404` if missing) |
| `POST` | `/api/bookings` | Create a new booking (`201 Created`, server forces `Pending`) |
| `PATCH` | `/api/bookings/{id}/confirm` | Confirm a pending booking (`409` if already confirmed) |
| `DELETE` | `/api/bookings/{id}` | Cancel/delete a booking (`204 No Content`) |
| `GET` | `/api/bookings/summary` | Server-side subtotal, 7% tax/fees, and total calculation |
| `POST` | `/api/bookings/checkout` | Requires non-empty `bookingIds` array; validates & confirms only those pending bookings atomically (Firestore transaction) and returns their receipt summary (`400` empty/invalid, `404` missing, `409` already confirmed) |

## Frontend Package Cleanup Note

The following unused AI Studio template packages were verified to have zero imports across `src/`, `vite.config.ts`, `index.html`, and npm scripts, and were removed from `package.json`:

- `express`
- `@types/express`
- `@google/genai`
- `dotenv`
- `tsx`

`autoprefixer` and `esbuild` were left untouched to keep changes minimal and safe. Destinations, Search Listings, Currency Switcher, and Newsletter remain on their existing local/mock implementations for Phase 1.

## Admin System (Firebase Auth + Custom Claims)

The project includes a role-protected Admin Control Center at **`/admin`** (login at **`/admin/login`**) backed by Spring Security and Firebase Authentication ID token verification (`admin=true` custom claim).

### 1. Firebase Console Setup

1. In Firebase Console (`zoraviatravels`), open **Build → Authentication → Sign-in method** and enable **Email/Password**.
2. Open **Project Settings → General → Your apps**, register a Web App (if not already registered), and copy the public config into a new `.env.local` file at the project root (see `.env.example`):
   ```env
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=zoraviatravels.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=zoraviatravels
   VITE_FIREBASE_STORAGE_BUCKET=zoraviatravels.firebasestorage.app
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   ```
   *(Never put a service-account JSON key in any `VITE_*` variable.)*
3. Under **Authentication → Users**, create your admin user with Email/Password (public admin self-registration is disabled).

### 2. Provision the `admin=true` Custom Claim (Trusted CLI Only)

Admin claims are never granted through an HTTP endpoint. Run the offline Gradle task using your external service account JSON key:

```powershell
cd backend
$env:JAVA_HOME = "C:\Users\USER\.jdks\jbr-21.0.11"
$env:FIREBASE_CREDENTIALS_PATH = "C:\game\firebase\zoraviatravels-firebase-adminsdk-fbsvc-3116764d98.json"
$env:FIREBASE_PROJECT_ID = "zoraviatravels"
.\gradlew.bat provisionAdmin --args="admin@example.com"
```

To revoke admin access:

```powershell
.\gradlew.bat provisionAdmin --args="admin@example.com --revoke"
```

### 3. Admin API Endpoints (Require `Authorization: Bearer <Firebase ID Token>` with `admin=true`)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/admin/me` | Verify current admin session |
| `GET` | `/api/admin/dashboard/overview` | Booking KPIs & confirmed revenue breakdown |
| `GET` | `/api/admin/dashboard/revenue?range=30d\|90d\|12m` | Revenue time-series (confirmed bookings only) |
| `GET` | `/api/admin/bookings?search=&status=&type=` | Search & filter all bookings |
| `GET` | `/api/admin/bookings/{id}` | Booking detail |
| `PATCH` | `/api/admin/bookings/{id}/status` | Update status (`Pending`/`Confirmed`/`Cancelled`) + audit log |
| `DELETE` | `/api/admin/bookings/{id}` | Delete booking + audit log |
| `GET` | `/api/admin/destinations` | List all destinations (active & hidden) |
| `POST` | `/api/admin/destinations` | Create destination + audit log |
| `PUT` | `/api/admin/destinations/{id}` | Update destination + audit log |
| `DELETE` | `/api/admin/destinations/{id}` | Delete destination + audit log |
| `GET` | `/api/admin/customers?search=` | List aggregated customers |
| `GET` | `/api/admin/customers/{customerId}` | Customer profile & booking history |
| `GET` | `/api/admin/audit-logs?limit=50` | Append-only admin action audit trail |
| `GET` | `/api/destinations` | **Public** active destinations catalog |

*(In `local` profile without Firebase Auth initialized, all `/api/admin/**` endpoints fail closed with `503 Service Unavailable`, while existing customer booking endpoints continue working.)*
