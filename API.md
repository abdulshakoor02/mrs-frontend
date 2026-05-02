# MRS — API Specification

Base URL: `http://localhost:8080/api/v1`

All protected routes require `Authorization: Bearer <access_token>` header.

Tenant-scoped routes automatically filter by the `tenant_id` in the JWT — no query parameter needed.

---

## Auth

### POST /auth/login

Authenticate a user and return JWT tokens.

**Request:**
```json
{
  "email": "user@example.com",
  "password": "secret123"
}
```

**Response (200):**
```json
{
  "access_token": "eyJ...",
  "refresh_token": "eyJ...",
  "user": {
    "id": "6650abc123",
    "name": "Dr. John Smith",
    "email": "smith@clinic.com",
    "role": "doctor",
    "tenant_id": "6650def456",
    "permissions": ["patients:read", "patients:write", "appointments:read", "appointments:write", "prescriptions:write", "invoices:write", "reports:write"],
    "nextcloud_folder": "CityHospital"
  }
}
```

### POST /auth/refresh

Refresh an expired access token.

**Request:**
```json
{
  "refresh_token": "eyJ..."
}
```

**Response (200):**
```json
{
  "access_token": "eyJ...",
  "refresh_token": "eyJ..."
}
```

### POST /auth/change-password

Change the current user's password. **Auth required.**

**Request:**
```json
{
  "old_password": "current123",
  "new_password": "newpass456"
}
```

### POST /auth/logout

Revoke the user's refresh token and invalidate the session. **Auth required.**

**Request:**
```json
{
  "refresh_token": "eyJ..."
}
```

**Response (200):**
```json
{
  "message": "Logged out successfully"
}
```

Also invalidates all refresh tokens for the user if `invalidate_all: true` is passed.

### POST /auth/forgot-password

Request a password reset email. **Public endpoint.**

**Request:**
```json
{
  "email": "user@example.com"
}
```

**Response (200):**
```json
{
  "message": "If an account with that email exists, a reset link has been sent."
}
```

Always returns 200 regardless of whether the email exists — prevents enumeration attacks.

### POST /auth/reset-password

Reset password using the token from the reset email. **Public endpoint.**

**Request:**
```json
{
  "token": "reset_token_from_email",
  "new_password": "newpass456"
}
```

**Response (200):**
```json
{
  "message": "Password reset successfully"
}
```

**Password requirements:** Minimum 8 characters, at least one uppercase letter, one lowercase letter, and one number.

---

## Tenants (Super Admin only)

### GET /tenants

List all tenants.

**Response (200):**
```json
{
  "data": [
    {
      "id": "6650abc123",
      "name": "City Hospital",
      "slug": "city-hospital",
      "phone": "+971-50-123-4567",
      "email": "info@cityhospital.com",
      "address": "Dubai, UAE",
      "logo_url": "https://cloud.example.com/remote.php/dav/files/admin/CityHospital/logo.png",
      "stamp_url": "https://cloud.example.com/remote.php/dav/files/admin/CityHospital/stamp.png",
      "is_active": true,
      "created_at": "2026-01-15T10:00:00Z"
    }
  ],
  "total": 1
}
```

### POST /tenants

Create a new tenant.

**Request:**
```json
{
  "name": "City Hospital",
  "slug": "city-hospital",
  "phone": "+971-50-123-4567",
  "email": "info@cityhospital.com",
  "address": "Dubai, UAE",
  "logo_url": "https://cloud.example.com/remote.php/dav/files/admin/CityHospital/logo.png",
  "stamp_url": "https://cloud.example.com/remote.php/dav/files/admin/CityHospital/stamp.png"
}
```

### PUT /tenants/:id

Update tenant details (name, phone, email, address, logo_url, stamp_url).

### PATCH /tenants/:id/status

Enable or disable a tenant.

**Request:**
```json
{
  "is_active": false
}
```

### PUT /tenants/:id/settings

Update tenant settings (timezone, currency, appointment configuration).

**Request:**
```json
{
  "timezone": "Asia/Dubai",
  "currency": "AED",
  "appointment_duration": 30,
  "working_hours": {
    "start": "09:00",
    "end": "18:00"
  },
  "working_days": ["monday", "tuesday", "wednesday", "thursday", "saturday"],
  "max_file_size_mb": 10,
  "allowed_file_types": ["pdf", "jpg", "jpeg", "png"]
}
```

---

## Users

### GET /users

List users within the tenant. **Admin/Doctor only.** Tenant-scoped.

**Query params:** `?role=patient&page=1&limit=20&search=john`

**Response (200):**
```json
{
  "data": [
    {
      "id": "6650abc123",
      "name": "John Doe",
      "email": "john@example.com",
      "role": "patient",
      "phone": "+971-50-987-6543",
      "is_active": true,
      "created_at": "2026-04-15T10:00:00Z"
    }
  ],
  "total": 45,
  "page": 1,
  "limit": 20
}
```

### POST /users

Create a new user within the tenant. **Admin only.** Tenant-scoped.

**Request:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "temp123",
  "role": "patient",
  "phone": "+971-50-987-6543",
  "date_of_birth": "1990-05-15",
  "gender": "male",
  "address": "Dubai, UAE"
}
```

**Admin can create roles:** `doctor`, `patient`, `receptionist`
**Super admin can create roles:** `admin` (tenant admin)

### GET /users/:id

Get user details. Tenant-scoped.

### PUT /users/:id

Update user details. Tenant-scoped.

### PATCH /users/:id/status

Enable/disable a user. **Admin only.** Tenant-scoped.

### GET /users/me

Get the current authenticated user's profile.

---

## Doctors

### GET /doctors

List doctors within the tenant with their profiles. Tenant-scoped. Used for appointment booking dropdowns and doctor selection.

**Query params:** `?specialization=General+Medicine&search=smith`

**Response (200):**
```json
{
  "data": [
    {
      "id": "6650def456",
      "name": "Dr. John Smith",
      "specialization": "General Medicine",
      "qualification": "MBBS, MD",
      "consultation_fee": 200.00,
      "available_slots": [
        {
          "day": "monday",
          "start": "09:00",
          "end": "12:00"
        },
        {
          "day": "monday",
          "start": "14:00",
          "end": "17:00"
        }
      ]
    }
  ],
  "total": 5
}
```

---

## Patients

### GET /patients

List patients. **Admin/Doctor only.** Tenant-scoped.

**Query params:** `?search=john&page=1&limit=20&status=active`

### GET /patients/:id

Get patient details including medical summary. Tenant-scoped.

**Response (200):**
```json
{
  "id": "6650abc123",
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+971-50-987-6543",
  "date_of_birth": "1990-05-15",
  "gender": "male",
  "blood_group": "O+",
  "allergies": ["Penicillin"],
  "emergency_contact": {
    "name": "Jane Doe",
    "phone": "+971-50-111-2222",
    "relation": "Spouse"
  },
  "medical_history": "Brief summary...",
  "created_at": "2026-01-15T10:00:00Z",
  "stats": {
    "total_appointments": 12,
    "total_prescriptions": 8,
    "total_invoices": 10,
    "last_visit": "2026-04-10T14:30:00Z"
  }
}
```

### POST /patients

Create a patient record. **Admin/Doctor only.** Tenant-scoped.

### PUT /patients/:id

Update patient record. **Admin/Doctor only.** Tenant-scoped.

---

## Appointments

### GET /appointments

List appointments. Tenant-scoped. Patients see only their own.

**Query params:** `?date=2026-04-28&status=confirmed&doctor_id=...&patient_id=...&page=1&limit=20`

**Response (200):**
```json
{
  "data": [
    {
      "id": "6650abc123",
      "patient": {
        "id": "...",
        "name": "John Doe"
      },
      "doctor": {
        "id": "...",
        "name": "Dr. Smith"
      },
      "date": "2026-04-28",
      "time_slot": "10:00-10:30",
      "status": "confirmed",
      "reason": "Follow-up checkup",
      "notes": "",
      "created_at": "2026-04-20T08:00:00Z"
    }
  ],
  "total": 25
}
```

### POST /appointments

Book a new appointment. Tenant-scoped. Patients can book for themselves.

The backend **prevents overlapping appointments** — if the requested time slot conflicts with an existing appointment for the same doctor, the request is rejected with a `409 Conflict` error. Available slots returned by `/appointments/available-slots` already exclude booked slots, but the create endpoint also validates to handle race conditions.

**Request:**
```json
{
  "patient_id": "6650abc123",
  "doctor_id": "6650def456",
  "date": "2026-04-30",
  "time_slot": "14:00-14:30",
  "reason": "Headache and fever"
}
```

**Error (409 Conflict):**
```json
{
  "error": "Slot unavailable",
  "message": "This time slot is already booked for Dr. Smith on 2026-04-30",
  "code": "SLOT_CONFLICT"
}
```

### PUT /appointments/:id

Update appointment details. Tenant-scoped.

### PATCH /appointments/:id/status

Update appointment status. Tenant-scoped.

**Request:**
```json
{
  "status": "completed",
  "notes": "Patient responded well to treatment"
}
```

**Status values:** `pending`, `confirmed`, `completed`, `cancelled`, `no-show`

### GET /appointments/available-slots

Get available time slots for a doctor on a specific date. Returns slots based on the doctor's `available_slots` configured in their profile, minus any already-booked appointments. Also excludes dates outside the tenant's `working_days` and `working_hours`.

**Query params:** `?doctor_id=...&date=2026-04-30`

**Response (200):**
```json
{
  "date": "2026-04-30",
  "doctor_id": "6650def456",
  "available_slots": [
    { "start": "09:00", "end": "09:30" },
    { "start": "09:30", "end": "10:00" },
    { "start": "10:00", "end": "10:30" },
    { "start": "14:00", "end": "14:30" }
  ],
  "unavailable_reasons": [
    "Lunch break: 12:00-14:00",
    "Already booked: 10:30-11:00"
  ]
}
```

**Note:** Slot duration is determined by the tenant's `appointment_duration` setting (default 30 minutes).

---

## Prescriptions

### GET /prescriptions

List prescriptions. Tenant-scoped. Patients see only their own.

**Query params:** `?patient_id=...&page=1&limit=20`

### POST /prescriptions

Create a prescription. **Doctor only.** Tenant-scoped.

**Request:**
```json
{
  "patient_id": "6650abc123",
  "appointment_id": "6650ghi789",
  "diagnosis": "Upper respiratory infection",
  "medications": [
    {
      "name": "Amoxicillin 500mg",
      "dosage": "1 capsule",
      "frequency": "3 times daily",
      "duration": "7 days",
      "notes": "Take after meals"
    },
    {
      "name": "Paracetamol 500mg",
      "dosage": "1 tablet",
      "frequency": "As needed",
      "duration": "5 days",
      "notes": "For fever above 38°C"
    }
  ],
  "advice": "Rest and drink plenty of fluids. Follow up in 1 week.",
  "follow_up_date": "2026-05-05"
}
```

### GET /prescriptions/:id

Get prescription details. Tenant-scoped.

### PUT /prescriptions/:id

Update prescription. **Doctor only.** Tenant-scoped.

### GET /prescriptions/:id/pdf

Generate and download a printable PDF of the prescription. **Tenant-scoped.**

**Response:** Binary PDF file with `Content-Type: application/pdf`.

The PDF is generated server-side using the tenant's logo and stamp (from `logo_url` and `stamp_url`).

---

## Invoices

### GET /invoices

List invoices. Tenant-scoped. Patients see only their own.

**Query params:** `?status=unpaid&patient_id=...&page=1&limit=20`

### POST /invoices

Create an invoice. **Admin/Doctor only.** Tenant-scoped.

**Request:**
```json
{
  "patient_id": "6650abc123",
  "appointment_id": "6650ghi789",
  "items": [
    {
      "description": "Consultation Fee",
      "quantity": 1,
      "unit_price": 200.00
    },
    {
      "description": "Blood Test - CBC",
      "quantity": 1,
      "unit_price": 150.00
    }
  ],
  "discount": 0,
  "tax_rate": 5,
  "notes": "Payment due within 30 days"
}
```

**Response (200):**
```json
{
  "id": "6650abc123",
  "invoice_number": "INV-2026-0042",
  "patient": { "id": "...", "name": "John Doe" },
  "items": [...],
  "subtotal": 350.00,
  "discount": 0,
  "tax": 17.50,
  "total": 367.50,
  "status": "unpaid",
  "due_date": "2026-05-28",
  "created_at": "2026-04-28T10:00:00Z"
}
```

### GET /invoices/:id

Get invoice details. Tenant-scoped.

### GET /invoices/:id/pdf

Generate and download a printable PDF of the invoice. **Tenant-scoped.**

**Response:** Binary PDF file with `Content-Type: application/pdf`.

The PDF includes the tenant's logo and stamp, itemized billing, tax breakdown, and payment status.

### POST /invoices/:id/payments

Record a payment against an invoice. **Admin only.** Tenant-scoped.

**Request:**
```json
{
  "amount": 367.50,
  "method": "card",
  "reference": "TXN-12345"
}
```

**Response (200):**
```json
{
  "payment": {
    "amount": 367.50,
    "method": "card",
    "reference": "TXN-12345",
    "paid_at": "2026-04-28T14:30:00Z",
    "received_by": "6650abc123"
  },
  "invoice_status": "paid",
  "total_paid": 367.50,
  "remaining": 0
}
```

When `total_paid >= total`, the invoice status is automatically updated to `paid`.

### PATCH /invoices/:id/status

Update invoice status (e.g., mark as cancelled). **Admin only.** Tenant-scoped.

**Request:**
```json
{
  "status": "cancelled"
}
```

**Note:** To record a payment, use `POST /invoices/:id/payments`. Status is automatically set to `paid` when `paid_amount >= total`.

---

## Reports (Medical Reports / Documents)

### GET /reports

List reports. Tenant-scoped. Patients see only their own.

**Query params:** `?patient_id=...&type=lab&page=1&limit=20`

### POST /reports

Create a report record (after uploading file to NextCloud). **Admin/Doctor only.** Tenant-scoped.

**Request:**
```json
{
  "patient_id": "6650abc123",
  "title": "Blood Test - CBC",
  "type": "lab",
  "description": "Complete blood count results",
  "file_url": "https://cloud.example.com/remote.php/dav/files/admin/CityHospital/reports/blood-test-123.pdf",
  "file_name": "blood-test-cbc.pdf",
  "file_size": 245000,
  "date": "2026-04-28"
}
```

**Report types:** `lab`, `imaging`, `prescription`, `discharge`, `referral`, `other`

### GET /reports/:id

Get report details. Tenant-scoped.

### DELETE /reports/:id

Delete a report record. **Admin only.** Tenant-scoped.

When a report is deleted, the backend also deletes the associated file from NextCloud by calling the NextCloud WebDAV DELETE endpoint on the `file_url`. If the NextCloud deletion fails, the database record is still soft-deleted and a warning is logged for manual cleanup.

---

## Dashboard Stats

### GET /dashboard/stats

Get role-specific dashboard statistics. Tenant-scoped.

**Response for Doctor (200):**
```json
{
  "today_appointments": 8,
  "total_patients": 156,
  "pending_prescriptions": 3,
  "unpaid_invoices": 12,
  "recent_appointments": [...],
  "monthly_revenue": 15400.00
}
```

**Response for Patient (200):**
```json
{
  "upcoming_appointments": 2,
  "total_visits": 12,
  "prescriptions": 8,
  "unpaid_invoices": 1,
  "recent_appointments": [...],
  "recent_reports": [...]
}
```

---

## Common Patterns

### Pagination

All list endpoints support pagination:
```
?page=1&limit=20
```

Response includes:
```json
{
  "data": [...],
  "total": 100,
  "page": 1,
  "limit": 20
}
```

### Error Response

```json
{
  "error": "Validation failed",
  "message": "Email is required",
  "code": "VALIDATION_ERROR"
}
```

### HTTP Status Codes

| Code | Meaning |
|------|---------|
| 200 | Success |
| 201 | Created |
| 400 | Bad request / validation error |
| 401 | Unauthorized (no token / expired) |
| 403 | Forbidden (insufficient role) |
| 404 | Not found |
| 409 | Conflict (duplicate email, slot overlap) |
| 429 | Too many requests (rate limited) |
| 500 | Internal server error |
