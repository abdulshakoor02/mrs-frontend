# MRS — Database Schema Specification

MongoDB 7.x — Shared database, tenant-scoped collections.

All tenant-specific collections include `tenant_id` (ObjectId) and `deleted_at` (*time.Time) for soft delete.

---

## Collections

### tenants

```json
{
  "_id": ObjectId,
  "name": "City Hospital",
  "slug": "city-hospital",
  "phone": "+971-50-123-4567",
  "email": "info@cityhospital.com",
  "address": "Dubai, UAE",
  "logo_url": "https://cloud.example.com/remote.php/dav/files/admin/CityHospital/logo.png",
  "is_active": true,
  "settings": {
    "timezone": "Asia/Dubai",
    "currency": "AED",
    "appointment_duration": 30,
    "working_hours": {
      "start": "09:00",
      "end": "18:00"
    },
    "working_days": ["monday", "tuesday", "wednesday", "thursday", "saturday"],
    "max_file_size_mb": 10,
    "allowed_file_types": ["pdf", "jpg", "jpeg", "png", "doc", "docx"]
  },
  "created_at": ISODate,
  "updated_at": ISODate,
  "deleted_at": null
}
```

**Indexes:**
- `{ slug: 1 }` unique
- `{ is_active: 1 }`

---

### users

All users (super admin, admin/doctor, patient) live in this collection, differentiated by `role`.

```json
{
  "_id": ObjectId,
  "tenant_id": ObjectId | null,
  "name": "Dr. John Smith",
  "email": "smith@clinic.com",
  "password_hash": "$2a$10$...",
  "role": "doctor",
  "permissions": [
    "patients:read",
    "patients:write",
    "appointments:read",
    "appointments:write",
    "prescriptions:write",
    "invoices:write",
    "reports:write"
  ],
  "phone": "+971-50-123-4567",
  "avatar_url": "https://cloud.example.com/...",
  "is_active": true,
  "login_attempts": 0,
  "locked_until": null,
  "last_login_at": ISODate,
  "created_at": ISODate,
  "updated_at": ISODate,
  "deleted_at": null
}
```

**Indexes:**
- `{ email: 1 }` unique (globally unique across all tenants — a user email can only exist once)
- `{ tenant_id: 1, role: 1 }`
- `{ tenant_id: 1, is_active: 1 }`

**Notes:**
- Super admin has `tenant_id: null`
- Passwords hashed with bcrypt (cost 10)
- Password requirements: minimum 8 characters, at least one uppercase, one lowercase, one number
- Permissions array determines fine-grained access; role determines coarse access
- Default permissions are assigned based on role at creation time
- `login_attempts` and `locked_until` implement account lockout (5 failed attempts → 15 min lock)

---

### patients

Extended patient profile, linked to a user account.

```json
{
  "_id": ObjectId,
  "tenant_id": ObjectId,
  "user_id": ObjectId,
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+971-50-987-6543",
  "date_of_birth": ISODate,
  "gender": "male",
  "blood_group": "O+",
  "allergies": ["Penicillin", "Peanuts"],
  "chronic_conditions": ["Diabetes Type 2"],
  "emergency_contact": {
    "name": "Jane Doe",
    "phone": "+971-50-111-2222",
    "relation": "Spouse"
  },
  "address": "Dubai, UAE",
  "notes": "Prefers morning appointments",
  "created_at": ISODate,
  "updated_at": ISODate,
  "deleted_at": null
}
```

**Indexes:**
- `{ tenant_id: 1, user_id: 1 }` unique
- `{ tenant_id: 1, name: "text", email: "text" }` — text search
- `{ tenant_id: 1, created_at: -1 }`

---

### doctor_profiles

Additional info for users with role=doctor.

```json
{
  "_id": ObjectId,
  "tenant_id": ObjectId,
  "user_id": ObjectId,
  "specialization": "General Medicine",
  "qualification": "MBBS, MD",
  "license_number": "DOC-2026-1234",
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
  ],
  "bio": "10+ years of experience in general medicine.",
  "created_at": ISODate,
  "updated_at": ISODate
}
```

**Indexes:**
- `{ tenant_id: 1, user_id: 1 }` unique
- `{ tenant_id: 1, specialization: 1 }`

---

### appointments

```json
{
  "_id": ObjectId,
  "tenant_id": ObjectId,
  "patient_id": ObjectId,
  "doctor_id": ObjectId,
  "date": ISODate,
  "time_slot": {
    "start": "10:00",
    "end": "10:30"
  },
  "status": "confirmed",
  "reason": "Follow-up checkup",
  "notes": "",
  "cancelled_reason": "",
  "created_by": ObjectId,
  "created_at": ISODate,
  "updated_at": ISODate,
  "deleted_at": null
}
```

**Status enum:** `pending`, `confirmed`, `completed`, `cancelled`, `no-show`

**Indexes:**
- `{ tenant_id: 1, date: 1, doctor_id: 1 }`
- `{ tenant_id: 1, doctor_id: 1, date: 1, "time_slot.start": 1 }` — used for overlap detection
- `{ tenant_id: 1, patient_id: 1, date: -1 }`
- `{ tenant_id: 1, status: 1 }`
- `{ tenant_id: 1, created_at: -1 }`

**Overlap prevention:** Creating an appointment checks that no existing appointment for the same doctor on the same date overlaps with the requested `time_slot`. A unique compound index on `(tenant_id, doctor_id, date, time_slot.start)` enables efficient overlap detection.

---

### prescriptions

```json
{
  "_id": ObjectId,
  "tenant_id": ObjectId,
  "patient_id": ObjectId,
  "doctor_id": ObjectId,
  "appointment_id": ObjectId,
  "diagnosis": "Upper respiratory infection",
  "medications": [
    {
      "name": "Amoxicillin 500mg",
      "dosage": "1 capsule",
      "frequency": "3 times daily",
      "duration": "7 days",
      "notes": "Take after meals"
    }
  ],
  "advice": "Rest and drink plenty of fluids.",
  "follow_up_date": ISODate,
  "created_at": ISODate,
  "updated_at": ISODate,
  "deleted_at": null
}
```

**Indexes:**
- `{ tenant_id: 1, patient_id: 1, created_at: -1 }`
- `{ tenant_id: 1, doctor_id: 1 }`
- `{ tenant_id: 1, appointment_id: 1 }`

---

### invoices

```json
{
  "_id": ObjectId,
  "tenant_id": ObjectId,
  "patient_id": ObjectId,
  "appointment_id": ObjectId,
  "invoice_number": "INV-2026-0042",
  "items": [
    {
      "description": "Consultation Fee",
      "quantity": 1,
      "unit_price": 200.00,
      "total": 200.00
    },
    {
      "description": "Blood Test - CBC",
      "quantity": 1,
      "unit_price": 150.00,
      "total": 150.00
    }
  ],
  "subtotal": 350.00,
  "discount": 0,
  "tax_rate": 5,
  "tax_amount": 17.50,
  "total": 367.50,
  "status": "unpaid",
  "payments": [
    {
      "amount": 200.00,
      "method": "card",
      "reference": "TXN-12345",
      "paid_at": ISODate,
      "received_by": ObjectId
    }
  ],
  "paid_amount": 200.00,
  "paid_at": null,
  "due_date": ISODate,
  "notes": "Payment due within 30 days",
  "created_by": ObjectId,
  "created_at": ISODate,
  "updated_at": ISODate,
  "deleted_at": null
}
```

**Status enum:** `unpaid`, `paid`, `cancelled`

**Payments:** Invoices support multiple payments via a `payments` array. When `paid_amount >= total`, the status is automatically set to `paid`.

**Indexes:**
- `{ tenant_id: 1, invoice_number: 1 }` unique per tenant
- `{ tenant_id: 1, patient_id: 1, created_at: -1 }`
- `{ tenant_id: 1, status: 1 }`
- `{ tenant_id: 1, created_at: -1 }`

**Invoice number generation:** `INV-{year}-{sequential_4_digits}` — auto-incremented per tenant per year using a counters collection.

---

### reports

Medical documents and lab results. Files stored in NextCloud; this collection stores metadata + URL.

When a report is deleted via the API, the backend sends a WebDAV DELETE request to NextCloud for the `file_url`. If the NextCloud deletion fails, the database record is still soft-deleted and a warning is logged for manual cleanup.

```json
{
  "_id": ObjectId,
  "tenant_id": ObjectId,
  "patient_id": ObjectId,
  "uploaded_by": ObjectId,
  "title": "Blood Test - CBC",
  "type": "lab",
  "description": "Complete blood count results",
  "file_url": "https://cloud.example.com/remote.php/dav/files/admin/CityHospital/reports/blood-test-cbc.pdf",
  "file_name": "blood-test-cbc.pdf",
  "file_size": 245000,
  "date": ISODate,
  "created_at": ISODate,
  "updated_at": ISODate,
  "deleted_at": null
}
```

**Type enum:** `lab`, `imaging`, `prescription`, `discharge`, `referral`, `other`

**Indexes:**
- `{ tenant_id: 1, patient_id: 1, created_at: -1 }`
- `{ tenant_id: 1, type: 1 }`

---

### counters

Auto-incrementing counters for invoice numbers, etc.

```json
{
  "_id": ObjectId,
  "tenant_id": ObjectId,
  "sequence_name": "invoice_2026",
  "value": 42
}
```

**Indexes:**
- `{ tenant_id: 1, sequence_name: 1 }` unique

---

### refresh_tokens

Stored refresh tokens for revocation support.

```json
{
  "_id": ObjectId,
  "user_id": ObjectId,
  "token_hash": "sha256_hash_of_token",
  "expires_at": ISODate,
  "created_at": ISODate,
  "revoked_at": null
}
```

**Indexes:**
- `{ token_hash: 1 }` unique
- `{ expires_at: 1 }` TTL index (auto-delete expired tokens)

---

### password_reset_tokens

Temporary tokens for password reset flow (emailed to users).

```json
{
  "_id": ObjectId,
  "user_id": ObjectId,
  "token_hash": "sha256_hash_of_token",
  "expires_at": ISODate,
  "used_at": null,
  "created_at": ISODate
}
```

**Indexes:**
- `{ token_hash: 1 }` unique
- `{ user_id: 1, created_at: -1 }`
- `{ expires_at: 1 }` TTL index (auto-delete expired tokens)

**Notes:**
- Tokens expire after 1 hour (configurable via `RESET_TOKEN_EXPIRY` env var)
- A token is invalidated after single use (`used_at` is set)
- Only the most recent token per user is valid; older tokens are rejected

---

### audit_logs

Tracks every data-modifying operation for compliance and debugging. Medical systems require an immutable audit trail.

```json
{
  "_id": ObjectId,
  "tenant_id": ObjectId,
  "user_id": ObjectId,
  "user_email": "smith@clinic.com",
  "user_role": "doctor",
  "action": "prescription.create",
  "resource_type": "prescription",
  "resource_id": ObjectId,
  "changes": {
    "before": null,
    "after": { "diagnosis": "Upper respiratory infection" }
  },
  "ip_address": "192.168.1.100",
  "user_agent": "Mozilla/5.0 ...",
  "created_at": ISODate
}
```

**Action enum patterns:**
- `{resource_type}.create` — e.g., `patient.create`, `prescription.create`
- `{resource_type}.update` — e.g., `appointment.update`, `invoice.update`
- `{resource_type}.delete` — soft delete, e.g., `report.delete`
- `{resource_type}.status_change` — e.g., `appointment.status_change`, `invoice.status_change`
- `auth.login`, `auth.logout`, `auth.failed_login`, `auth.password_reset`

**Indexes:**
- `{ tenant_id: 1, created_at: -1 }`
- `{ tenant_id: 1, resource_type: 1, resource_id: 1 }`
- `{ tenant_id: 1, user_id: 1, created_at: -1 }`
- `{ tenant_id: 1, action: 1 }`

**Notes:**
- Super admin actions have `tenant_id: null`
- `changes` field stores the diff (before/after) for update operations
- This collection is **append-only** — no updates or deletes, even by super admin
- Logs are retained indefinitely for medical compliance

---

## Tenant Scoping Rules

| Collection | tenant_id | Super Admin Access |
|------------|-----------|-------------------|
| tenants | N/A | Full CRUD |
| users | Required (null for super admin) | Full CRUD across all tenants |
| patients | Required | Read only (cross-tenant analytics) |
| doctor_profiles | Required | Read only |
| appointments | Required | Read only |
| prescriptions | Required | Read only |
| invoices | Required | Read only |
| reports | Required | Read only |
| counters | Required | No access |
| refresh_tokens | N/A | No access |
| password_reset_tokens | N/A | No access |
| audit_logs | Required (null for super admin) | Read only (all tenants) |

## Common Fields

All tenant-scoped documents follow this pattern:

```go
type BaseModel struct {
    ID        primitive.ObjectID  `bson:"_id,omitempty" json:"id"`
    TenantID  primitive.ObjectID  `bson:"tenant_id" json:"tenant_id"`
    CreatedAt time.Time           `bson:"created_at" json:"created_at"`
    UpdatedAt time.Time           `bson:"updated_at" json:"updated_at"`
    DeletedAt *time.Time          `bson:"deleted_at,omitempty" json:"deleted_at,omitempty"`
}
```

Soft delete: setting `DeletedAt` to current time. All queries include `deleted_at: nil` filter by default.
