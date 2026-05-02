# MRS — Architecture Specification

## Overview

MRS (Medical Records System) is a multi-tenant hospital and clinic management platform. It provides role-based access for three user tiers: **Super Admin** (service provider), **Doctor/Admin** (clinic staff), and **Patient** (end user).

## Tech Stack

| Layer | Technology | Version |
|-------|-----------|---------|
| Frontend | Next.js (App Router) | Latest |
| Backend | Go + Fiber | Latest |
| Database | MongoDB | 7.x |
| Auth | JWT (access + refresh tokens) | — |
| File Storage | NextCloud (WebDAV) | — |
| Styling | Tailwind CSS + DESIGN.md tokens | — |
| API Docs | Swaggo/swag + Fiber Swagger | Latest |

## Repository Structure

```
~/apps/
├── mrs-frontend/          # Next.js app
│   ├── DESIGN.md          # Design system spec
│   ├── ARCHITECTURE.md    # This file
│   ├── API.md             # API specification
│   ├── DATABASE.md        # Schema specification
│   └── src/
│       ├── app/
│       │   ├── (auth)/    # Login pages (public)
│       │   ├── (dashboard)/ # Authenticated layouts
│       │   │   ├── super-admin/  # Tenant & admin management
│       │   │   ├── doctor/       # Doctor dashboard
│       │   │   └── patient/      # Patient dashboard
│       │   └── api/       # Next.js API routes (NextCloud proxy)
│       ├── components/    # Shared UI components
│       ├── hooks/         # Custom hooks (useAuth, useNextcloud)
│       ├── lib/           # Utilities, API client, JWT helpers
│       └── types/         # TypeScript interfaces
│
├── mrs-backend/           # Go + Fiber API
│   ├── cmd/
│   │   └── server/        # Entry point
│   ├── docs/              # Auto-generated Swagger docs (swag init output)
│   │   ├── docs.go
│   │   ├── swagger.json
│   │   └── swagger.yaml
│   ├── internal/
│   │   ├── core/
│   │   │   ├── domain/    # Entity structs
│   │   │   ├── ports/     # Interfaces (services, repos)
│   │   │   └── services/  # Business logic
│   │   ├── adapters/
│   │   │   ├── http/      # Fiber handlers + routes
│   │   │   ├── middleware/ # Auth, tenant, RBAC middleware
│   │   │   └── mongodb/   # Repository implementations
│   │   └── config/        # Environment config
│   └── go.mod
```

## Multi-Tenancy Architecture

### Strategy: Shared Database, Tenant-ID Filtering

All tenant data lives in the same MongoDB database. Every collection that contains tenant-specific data includes a `tenant_id` field (ObjectId reference to the `tenants` collection). The middleware layer automatically injects tenant context — API handlers never need to manually filter by tenant.

### How It Works

```
┌──────────┐     ┌──────────────┐     ┌─────────────┐     ┌──────────┐
│  Client   │────>│  Fiber       │────>│  Middleware  │────>│  Handler │
│  (JWT)    │     │  Router      │     │  Pipeline    │     │          │
└──────────┘     └──────────────┘     └─────────────┘     └──────────┘
                                          │
                                          ├─ 1. AuthMiddleware: validate JWT, extract user_id + role + tenant_id
                                          ├─ 2. TenantMiddleware: inject tenant_id into Fiber context (locals)
                                          └─ 3. RBACMiddleware: check role permissions for the route
```

**Middleware chain:**

1. **AuthMiddleware** — Validates the JWT access token. Extracts `user_id`, `role`, and `tenant_id` from claims. Sets them in Fiber's `c.Locals()`.

2. **TenantMiddleware** — For tenant-scoped routes, reads `tenant_id` from `c.Locals()` and injects it into a `TenantFilter` that gets passed to the repository layer. Super admin routes skip tenant filtering.

3. **RBACMiddleware** — Checks if the user's role has access to the requested route. Returns 403 if unauthorized.

### Tenant Context Injection

```go
// In middleware
c.Locals("user_id", claims.UserID)
c.Locals("role", claims.Role)
c.Locals("tenant_id", claims.TenantID)

// In repository layer — all queries automatically include tenant_id
func (r *PatientRepo) FindAll(ctx context.Context, tenantID primitive.ObjectID) ([]domain.Patient, error) {
    filter := bson.M{"tenant_id": tenantID, "deleted_at": nil}
    // ... query
}
```

The handler extracts `tenant_id` from `c.Locals("tenant_id")` and passes it to the service/repository. The repository always scopes queries by `tenant_id`. **No handler can accidentally query across tenants.**

### Super Admin Exception

Super admin has `tenant_id: null` in their JWT. They bypass tenant middleware and can:
- List all tenants
- Create/edit/disable tenants
- Create admin users for any tenant
- View cross-tenant analytics

## Role Hierarchy

```
Super Admin (you, the service provider)
├── Can: Manage tenants, create admin users, view all data, system settings
├── tenant_id: null (not scoped)
└── Created via: Database seed script

    Tenant Admin / Doctor
    ├── Can: Manage patients, appointments, prescriptions, invoices, reports
    ├── Can: Create patient accounts within their tenant
    ├── tenant_id: ObjectId (scoped to their clinic)
    └── Created by: Super Admin

        Patient
        ├── Can: View own appointments, invoices, reports
        ├── Can: Book appointments
        ├── tenant_id: ObjectId (scoped to their clinic)
        └── Created by: Admin/Doctor
```

### Role-Based UI Adaptation

The backend returns the user's role and permissions in the JWT payload and login response. The frontend uses this to:

1. **Route to the correct dashboard** — `/super-admin/*`, `/doctor/*`, `/patient/*`
2. **Show/hide navigation items** — Sidebar renders only items the role can access
3. **Adapt component density** — Doctor view shows more data columns; patient view is simpler
4. **Control action buttons** — Create/edit/delete buttons only appear for authorized roles

Login response shape:
```json
{
  "access_token": "eyJ...",
  "refresh_token": "eyJ...",
  "user": {
    "id": "...",
    "name": "Dr. Smith",
    "email": "smith@clinic.com",
    "role": "doctor",
    "tenant_id": "6650...",
    "permissions": ["patients:read", "patients:write", "appointments:read", "appointments:write", "prescriptions:write", "invoices:write", "reports:write"],
    "nextcloud_folder": "ClinicName"
  }
}
```

## File Storage: NextCloud Integration

Files (lab reports, prescriptions, patient documents) are uploaded directly from the frontend to NextCloud via WebDAV. The Go backend is completely file-agnostic — it only stores URL strings.

### Upload Flow

```
┌──────────────┐    base64     ┌──────────────────────┐    WebDAV PUT    ┌────────────┐
│  File Input   │─────────────>│  /api/nextcloud       │────────────────>│  NextCloud  │
│  (React)      │              │  (Next.js API route)  │<────────────────│  (WebDAV)   │
└──────────────┘              └──────────────────────┘    returns URL   └────────────┘
                                       │
                                       │ returns WebDAV URL
                                       v
                               ┌──────────────────────┐    JSON POST    ┌──────────────┐
                               │  Form Component      │────────────────>│  Go Backend  │
                               │  (report_url: URL)   │                 │  (MongoDB)   │
                               └──────────────────────┘                 └──────────────┘
```

### Load Flow

```
┌──────────────┐    GET /api/nextcloud/image?url=...    ┌──────────────┐    WebDAV GET    ┌────────────┐
│  <img src>   │───────────────────────────────────────>│  Proxy Route │────────────────>│  NextCloud  │
│              │<───────────────────────────────────────│  (adds auth) │<────────────────│  (WebDAV)   │
└──────────────┘         binary image response          └──────────────┘                 └────────────┘
```

### Key Points

- Frontend handles all file operations (upload, delete, folder creation)
- Backend stores only the raw WebDAV URL as a string field
- Image proxy route adds Basic Auth (credentials never exposed to browser)
- Folder naming: tenant name (e.g., `/ClinicName/reports/file.pdf`)
- File types: PDF reports, JPG/PNG images, document scans
- Allowed extensions (configurable per tenant): `pdf`, `jpg`, `jpeg`, `png`, `doc`, `docx`
- Max file size: configurable per tenant via `tenant.settings.max_file_size_mb` (default: 10MB)

## Authentication Flow

### Login

1. User submits email + password
2. Backend validates credentials against MongoDB `users` collection
3. Backend generates JWT with claims: `user_id`, `email`, `role`, `tenant_id`, `permissions`
4. Backend returns access token (15min expiry) + refresh token (7 day expiry)
5. Frontend stores tokens in httpOnly cookies
6. Frontend routes to role-specific dashboard

### Token Refresh

1. Frontend detects 401 response
2. Automatically calls `/api/auth/refresh` with refresh token
3. Gets new access token
4. Retries the original request

### JWT Claims Structure

```json
{
  "sub": "user_id",
  "email": "user@example.com",
  "role": "doctor",
  "tenant_id": "6650abc123...",
  "permissions": ["patients:read", "patients:write", ...],
  "nextcloud_folder": "ClinicName",
  "exp": 1714500000,
  "iat": 1714499100
}
```

## Swagger / OpenAPI Documentation

The backend auto-generates interactive API documentation using **swaggo/swag** with Fiber Swagger middleware.

### Setup

Three Go modules:
- `github.com/swaggo/swag` — Command-line tool that parses handler annotations and generates OpenAPI spec files
- `github.com/swaggo/fiber-swagger` — Fiber middleware that serves the Swagger UI
- `github.com/swaggo/files` — Serves the generated `swagger.json` / `swagger.yaml`

### Annotation Pattern

Every handler function is annotated with swag comments above the function:

```go
// ListPatients godoc
// @Summary List all patients
// @Description Get a paginated list of patients within the tenant. Admin/Doctor only.
// @Tags patients
// @Accept json
// @Produce json
// @Param search query string false "Search by name or email"
// @Param page query int false "Page number" default(1)
// @Param limit query int false "Items per page" default(20)
// @Param status query string false "Filter by status" Enums(active, inactive)
// @Success 200 {object} types.PaginatedResponse{Data=[]types.PatientResponse}
// @Failure 401 {object} types.ErrorResponse
// @Failure 403 {object} types.ErrorResponse
// @Router /patients [get]
// @Security BearerAuth
func (h *PatientHandler) ListPatients(c *fiber.Ctx) error { ... }
```

### General API Info

Defined once in the main entry point (`cmd/server/main.go`):

```go
// @title MRS API
// @version 1.0
// @description Multi-tenant Medical Records System API
// @termsOfService http://swagger.io/terms/

// @contact.name MRS Support
// @contact.email support@mrs-app.com

// @license.name MIT
// @license.url https://opensource.org/licenses/MIT

// @host localhost:8080
// @BasePath /api/v1

// @securityDefinitions.apikey BearerAuth
// @in header
// @name Authorization

// @externalDocs.description OpenAPI
// @externalDocs.url https://swagger.io/resources/open-api/
```

### Running swag init

```bash
# Install swag CLI (one-time)
go install github.com/swaggo/swag/cmd/swag@latest

# Regenerate docs after changing annotations
swag init -g cmd/server/main.go -o docs/
```

This writes `docs/docs.go`, `docs/swagger.json`, and `docs/swagger.yaml`.

### Serving Swagger UI

In the Fiber app setup:

```go
import fiberSwagger "github.com/swaggo/fiber-swagger"
import _ "mrs-backend/docs" // auto-load generated docs

// Routes
app.Get("/swagger/*", fiberSwagger.HandlerDefault)  // Swagger UI at /swagger/
app.Get("/swagger.json", fiberSwagger.Handler{URL: "swagger.json"}) // Raw JSON
```

In production, Swagger UI can be disabled via `SWAGGER_ENABLED=false` env var.

### Access

| Environment | URL |
|-------------|-----|
| Local | `http://localhost:8080/swagger/` |
| Staging | `https://api-staging.mrs.example.com/swagger/` |
| Production | Disabled (or restricted to admin IPs) |

### Models

Request/response structs are defined in `internal/core/domain/` and documented with swag field annotations:

```go
// Patient response model
// swagger:model PatientResponse
type PatientResponse struct {
    ID        string    `json:"id" example:"6650abc123"`
    Name      string    `json:"name" example:"John Doe"`
    Email     string    `json:"email" example:"john@example.com"`
    Phone     string    `json:"phone" example:"+971-50-987-6543"`
    // ... more fields
}
```

### Workflow

1. Write/modify handler annotations
2. Run `swag init` to regenerate docs
3. Commit `docs/` output (swagger.json/yaml/docs.go) to the repo
4. Swagger UI auto-serves the latest spec on app startup
5. For API.md changes — update handler annotations first, then regenerate

## Environment Variables

### Frontend (.env.local)

```env
NEXT_PUBLIC_API_URL=http://localhost:8080
NEXTCLOUD_URL=https://cloud.example.com
NEXTCLOUD_USERNAME=admin
NEXTCLOUD_PASSWORD=***
```

### Backend (.env)

```env
PORT=8080
MONGODB_URI=mongodb://localhost:27017
MONGODB_DATABASE=mrs
JWT_SECRET=***
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=168h
RESET_TOKEN_EXPIRY=1h
CORS_ORIGINS=http://localhost:3000
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=***
SMTP_PASSWORD=***
SMTP_FROM=noreply@mrs-app.com
RATE_LIMIT_REQUESTS=100
RATE_LIMIT_WINDOW=15m
SWAGGER_ENABLED=true
```

## CORS & Production

In development, `CORS_ORIGINS` allows the Next.js dev server (port 3000). In production, the backend and frontend should be deployed behind the same domain with a reverse proxy (Nginx/Caddy):

- Frontend: `https://mrs.example.com` (served by Nginx)
- Backend: `https://mrs.example.com/api` (proxied to Fiber on port 8080)
- NextCloud proxy: `https://mrs.example.com/nc` (proxied to NextCloud)

This eliminates CORS issues entirely. If separate domains are needed, configure `CORS_ORIGINS` with the production frontend URL.

## Security

### Password Policy
- Minimum 8 characters
- At least one uppercase letter, one lowercase letter, and one number
- Passwords hashed with bcrypt (cost factor 10)
- No plaintext storage, no reversible encryption

### Account Lockout
- After 5 consecutive failed login attempts, the account is locked for 15 minutes
- Counter resets on successful login or after lockout expires
- Implemented via a `login_attempts` counter and `locked_until` timestamp on the user document

### Rate Limiting
- **Authentication endpoints** (login, forgot-password, reset-password): 10 requests per 15 minutes per IP
- **General API endpoints**: 100 requests per 15 minutes per user
- **File upload proxy**: 20 requests per hour per user
- Rate limits return `429 Too Many Requests` with a `Retry-After` header

### Audit Logging
Every data-modifying operation is recorded in the `audit_logs` collection (see DATABASE.md). This provides a complete trail of who did what, when, for medical compliance and debugging.

### Input Validation
- All incoming JSON is validated against strict schemas (using Go struct tags + custom validators)
- MongoDB injection prevented by using the official Go driver with proper BSON marshaling
- JWT tokens are validated on every request; expired tokens are rejected

### Data Protection
- All sensitive fields (password hashes, tokens) are never included in API responses
- Soft delete is used for all records — data is never permanently removed
- File access is proxied through the frontend with server-side authentication (NextCloud credentials never exposed to the browser)
