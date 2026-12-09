# API Endpoints

Base URL: `/api`

## Authentication

### POST /api/auth/register

**Summary:** Registers a new user and sends a six-digit OTP to the user's email.  
**Auth / Headers:** None  
**Path Parameters:** None  
**Query Parameters:** None

**Request Body:**

```json
{
  "name": "Ada Okafor",
  "email": "ada@example.com",
  "phone": "+2348012345678",
  "password": "Storage123",
  "role": "farmer",
  "region": "Lagos"
}
```

All fields are required. `role` is one of `farmer`, `trader`, `operator`, or `attendant`; `password` must contain a letter and number and be 8–72 characters; `phone` must contain 7–15 digits with an optional leading `+`.

**Success Response — 201 Created:**

```json
{
  "success": true,
  "message": "Registration successful. Verify your OTP.",
  "data": {
    "user": {
      "_id": "64b000000000000000000001",
      "name": "Ada Okafor",
      "email": "ada@example.com",
      "phone": "+2348012345678",
      "role": "farmer",
      "region": "Lagos",
      "status": "pending",
      "isVerified": false
    },
    "message": "OTP sent to your email address."
  }
}
```

**Common Error Responses:**

```json
{
  "success": false,
  "message": "An account with this email or phone number already exists.",
  "code": "CONFLICT"
}
```

```json
{
  "success": false,
  "message": "Invalid user role.",
  "code": "VALIDATION_ERROR"
}
```

### POST /api/auth/verify-otp

**Summary:** Verifies a user's account using the emailed six-digit OTP.  
**Auth / Headers:** None  
**Path Parameters:** None  
**Query Parameters:** None

**Request Body:**

```json
{
  "email": "ada@example.com",
  "code": "123456"
}
```

Both fields are required. `code` must be a six-digit string.

**Success Response — 200 OK:**

```json
{
  "success": true,
  "message": "Account verified successfully.",
  "data": {
    "user": {
      "_id": "64b000000000000000000001",
      "name": "Ada Okafor",
      "email": "ada@example.com",
      "role": "farmer",
      "status": "verified",
      "isVerified": true
    }
  }
}
```

**Common Error Responses:**

```json
{
  "success": false,
  "message": "Incorrect OTP.",
  "code": "VALIDATION_ERROR"
}
```

```json
{
  "success": false,
  "message": "OTP has expired. Request a new one.",
  "code": "VALIDATION_ERROR"
}
```

### POST /api/auth/resend-otp

**Summary:** Generates and emails a fresh verification OTP.  
**Auth / Headers:** None  
**Path Parameters:** None  
**Query Parameters:** None

**Request Body:**

```json
{
  "email": "ada@example.com"
}
```

`email` is required and must be valid.

**Success Response — 200 OK:**

```json
{
  "success": true,
  "message": "A new OTP has been sent to your email address.",
  "data": {
    "message": "A new OTP has been sent to your email address."
  }
}
```

**Common Error Responses:**

```json
{
  "success": false,
  "message": "User not found.",
  "code": "NOT_FOUND"
}
```

```json
{
  "success": false,
  "message": "Account is already verified.",
  "code": "VALIDATION_ERROR"
}
```

### POST /api/auth/login

**Summary:** Authenticates a verified user with email or phone and password.  
**Auth / Headers:** None  
**Path Parameters:** None  
**Query Parameters:** None

**Request Body:**

```json
{
  "identifier": "ada@example.com",
  "password": "Storage123"
}
```

Both fields are required. `identifier` may be an email address or phone number.

**Success Response — 200 OK:**

```json
{
  "success": true,
  "message": "Login successful.",
  "data": {
    "user": {
      "_id": "64b000000000000000000001",
      "name": "Ada Okafor",
      "email": "ada@example.com",
      "role": "farmer",
      "status": "verified",
      "isVerified": true
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.example"
  }
}
```

**Common Error Responses:**

```json
{
  "success": false,
  "message": "Invalid login credentials.",
  "code": "UNAUTHORIZED"
}
```

```json
{
  "success": false,
  "message": "Please verify your account first.",
  "code": "FORBIDDEN"
}
```

## Health

### GET /api/health

**Summary:** Checks whether the API process is running.  
**Auth / Headers:** None  
**Path Parameters:** None  
**Query Parameters:** None  
**Request Body:** None

**Success Response — 200 OK:**

```json
{
  "success": true,
  "message": "ICE VAULT API is running."
}
```

**Common Error Responses:**

```json
{
  "success": false,
  "message": "Route not found",
  "code": "NOT_FOUND"
}
```

## Facilities

### GET /api/facilities/search

**Summary:** Searches facilities by optional region, state, or accepted produce.  
**Auth / Headers:** None  
**Path Parameters:** None  
**Query Parameters:**
- `region` string, optional — facility region.
- `state` string, optional — state filter; controller recognizes this parameter.
- `produce` string, optional — exact accepted produce name.

**Request Body:** None

**Success Response — 200 OK:**

```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "_id": "64b100000000000000000001",
      "name": "Lagos Cold Vault",
      "region": "Lagos",
      "address": "12 Warehouse Road, Lagos",
      "capacityKg": 50000,
      "priceperKgperDay": 250,
      "acceptedProduce": ["Tomatoes", "Onions"],
      "isAvailable": true
    }
  ]
}
```

**Common Error Responses:**

```json
{
  "success": false,
  "message": "An unexpected error occurred",
  "code": "SERVER_ERROR"
}
```

### GET /api/facilities

**Summary:** Lists all facilities.  
**Auth / Headers:** None  
**Path Parameters:** None  
**Query Parameters:** None  
**Request Body:** None

**Success Response — 200 OK:**

```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "_id": "64b100000000000000000001",
      "name": "Lagos Cold Vault",
      "region": "Lagos",
      "address": "12 Warehouse Road, Lagos",
      "capacityKg": 50000,
      "priceperKgperDay": 250,
      "acceptedProduce": ["Tomatoes", "Onions"],
      "photos": ["https://example.com/facility.jpg"],
      "isAvailable": true
    }
  ]
}
```

**Common Error Responses:**

```json
{
  "success": false,
  "message": "An unexpected error occurred",
  "code": "SERVER_ERROR"
}
```

### POST /api/facilities

**Summary:** Registers a new cold-room facility for the authenticated operator.  
**Auth / Headers:** `Authorization: Bearer <token>`; operator role required  
**Path Parameters:** None  
**Query Parameters:** None

**Request Body:**

```json
{
  "name": "Lagos Cold Vault",
  "region": "Lagos",
  "address": "12 Warehouse Road, Lagos",
  "capacityKg": 50000,
  "priceperKgperDay": 250,
  "acceptedProduce": ["Tomatoes", "Onions", "Pepper"],
  "photos": ["https://example.com/facility.jpg"],
  "isAvailable": true
}
```

Required: `name`, `region`, `address`, `capacityKg`, `priceperKgperDay`. Optional: `acceptedProduce`, `photos`, `isAvailable`.

**Success Response — 201 Created:**

```json
{
  "success": true,
  "message": "Facility created successfully.",
  "data": {
    "_id": "64b100000000000000000001",
    "operator": "64b000000000000000000002",
    "name": "Lagos Cold Vault",
    "region": "Lagos",
    "address": "12 Warehouse Road, Lagos",
    "capacityKg": 50000,
    "priceperKgperDay": 250,
    "acceptedProduce": ["Tomatoes", "Onions", "Pepper"],
    "isAvailable": true
  }
}
```

**Common Error Responses:**

```json
{
  "success": false,
  "message": "Authentication required",
  "code": "UNAUTHORIZED"
}
```

```json
{
  "success": false,
  "message": "You do not have permission to access this resource.",
  "code": "FORBIDDEN"
}
```

### GET /api/facilities/:id

**Summary:** Retrieves a single facility by MongoDB ID.  
**Auth / Headers:** None  
**Path Parameters:** `id` string, required — facility MongoDB ID.  
**Query Parameters:** None  
**Request Body:** None

**Success Response — 200 OK:**

```json
{
  "success": true,
  "data": {
    "_id": "64b100000000000000000001",
    "name": "Lagos Cold Vault",
    "region": "Lagos",
    "capacityKg": 50000,
    "priceperKgperDay": 250,
    "isAvailable": true
  }
}
```

**Common Error Responses:**

```json
{
  "success": false,
  "message": "Facility not found.",
  "code": "NOT_FOUND"
}
```

### PATCH /api/facilities/:id

**Summary:** Updates a facility owned by the authenticated operator.  
**Auth / Headers:** `Authorization: Bearer <token>`; operator role required  
**Path Parameters:** `id` string, required — facility MongoDB ID.  
**Query Parameters:** None

**Request Body:**

```json
{
  "name": "Lagos Cold Vault Updated",
  "region": "Lagos",
  "address": "18 Warehouse Road, Lagos",
  "capacityKg": 60000,
  "priceperKgperDay": 275,
  "acceptedProduce": ["Tomatoes", "Fish"],
  "photos": ["https://example.com/facility-new.jpg"],
  "isAvailable": true
}
```

All fields are optional for this update.

**Success Response — 200 OK:**

```json
{
  "success": true,
  "message": "Facility updated successfully.",
  "data": {
    "_id": "64b100000000000000000001",
    "name": "Lagos Cold Vault Updated",
    "capacityKg": 60000,
    "priceperKgperDay": 275,
    "isAvailable": true
  }
}
```

**Common Error Responses:**

```json
{
  "success": false,
  "message": "Facility not found or you are not authorized to update it.",
  "code": "NOT_FOUND"
}
```

### DELETE /api/facilities/:id

**Summary:** Deletes a facility owned by the authenticated operator.  
**Auth / Headers:** `Authorization: Bearer <token>`; operator role required  
**Path Parameters:** `id` string, required — facility MongoDB ID.  
**Query Parameters:** None  
**Request Body:** None

**Success Response — 200 OK:**

```json
{
  "success": true,
  "message": "Facility deleted successfully."
}
```

**Common Error Responses:**

```json
{
  "success": false,
  "message": "Facility not found or you are not authorized to delete it.",
  "code": "NOT_FOUND"
}
```

### GET /api/facilities/:id/availability

**Summary:** Returns total, occupied, and available facility capacity.  
**Auth / Headers:** None  
**Path Parameters:** `id` string, required — facility MongoDB ID.  
**Query Parameters:** None  
**Request Body:** None

**Success Response — 200 OK:**

```json
{
  "success": true,
  "data": {
    "totalCapacity": 50000,
    "occupiedCapacity": 0,
    "availableCapacity": 50000
  }
}
```

**Common Error Responses:**

```json
{
  "success": false,
  "message": "Facility not found.",
  "code": "NOT_FOUND"
}
```

## Bookings

### POST /api/bookings

**Summary:** Creates a storage booking for an authenticated farmer or trader.  
**Auth / Headers:** `Authorization: Bearer <token>`; farmer or trader role required  
**Path Parameters:** None  
**Query Parameters:** None

**Request Body:**

```json
{
  "facility": "64b100000000000000000001",
  "produce": "Tomatoes",
  "quantity": 2500,
  "startDate": "2026-12-10",
  "endDate": "2026-12-20"
}
```

All fields are required. `quantity` must be a finite number greater than zero; dates must be valid ISO dates with `endDate` after `startDate`.

**Success Response — 201 Created:**

```json
{
  "success": true,
  "message": "Booking created successfully.",
  "data": {
    "_id": "64b200000000000000000001",
    "reference": "IV-64b200000000000000000001",
    "facility": "64b100000000000000000001",
    "productType": "Tomatoes",
    "quantityKg": 2500,
    "startDate": "2026-12-10T00:00:00.000Z",
    "endDate": "2026-12-20T00:00:00.000Z",
    "totalAmount": 625000,
    "outstandingFees": 625000,
    "paymentStatus": "pending",
    "bookingStatus": "pending_payment",
    "lifecycleStatus": "pending_payment"
  }
}
```

**Common Error Responses:**

```json
{
  "success": false,
  "message": "Provide all required booking details.",
  "code": "VALIDATION_ERROR"
}
```

```json
{
  "success": false,
  "message": "You are not allowed to create bookings.",
  "code": "FORBIDDEN"
}
```

```json
{
  "success": false,
  "message": "Facility not found.",
  "code": "NOT_FOUND"
}
```

### GET /api/bookings/my-bookings

**Summary:** Lists all bookings belonging to the authenticated user.  
**Auth / Headers:** `Authorization: Bearer <token>`  
**Path Parameters:** None  
**Query Parameters:** None  
**Request Body:** None

**Success Response — 200 OK:**

```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "_id": "64b200000000000000000001",
      "reference": "IV-64b200000000000000000001",
      "productType": "Tomatoes",
      "quantityKg": 2500,
      "bookingStatus": "pending_payment",
      "lifecycleStatus": "pending_payment",
      "paymentStatus": "pending"
    }
  ]
}
```

**Common Error Responses:**

```json
{
  "success": false,
  "message": "Authentication required",
  "code": "UNAUTHORIZED"
}
```

### GET /api/bookings/:id

**Summary:** Retrieves a booking if the requester owns it or operates its facility.  
**Auth / Headers:** `Authorization: Bearer <token>`  
**Path Parameters:** `id` string, required — booking MongoDB ID.  
**Query Parameters:** None  
**Request Body:** None

**Success Response — 200 OK:**

```json
{
  "success": true,
  "data": {
    "_id": "64b200000000000000000001",
    "reference": "IV-64b200000000000000000001",
    "productType": "Tomatoes",
    "quantityKg": 2500,
    "startDate": "2026-12-10T00:00:00.000Z",
    "endDate": "2026-12-20T00:00:00.000Z",
    "lifecycleStatus": "pending_payment",
    "paymentStatus": "pending"
  }
}
```

**Common Error Responses:**

```json
{
  "success": false,
  "message": "Booking not found.",
  "code": "NOT_FOUND"
}
```

```json
{
  "success": false,
  "message": "Not authorized to view this booking.",
  "code": "FORBIDDEN"
}
```

### PATCH /api/bookings/:id/cancel

**Summary:** Cancels a pending-payment booking owned by the authenticated user.  
**Auth / Headers:** `Authorization: Bearer <token>`  
**Path Parameters:** `id` string, required — booking MongoDB ID.  
**Query Parameters:** None  
**Request Body:** None

**Success Response — 200 OK:**

```json
{
  "success": true,
  "message": "Booking cancelled successfully.",
  "data": {
    "_id": "64b200000000000000000001",
    "bookingStatus": "cancelled",
    "lifecycleStatus": "cancelled"
  }
}
```

**Common Error Responses:**

```json
{
  "success": false,
  "message": "Only pending bookings can be cancelled.",
  "code": "VALIDATION_ERROR"
}
```

### PATCH /api/bookings/:id/status

**Summary:** Allows a facility operator to confirm or reject a pending booking.  
**Auth / Headers:** `Authorization: Bearer <token>`; operator role required  
**Path Parameters:** `id` string, required — booking MongoDB ID.  
**Query Parameters:** None

**Request Body:**

```json
{
  "status": "confirmed"
}
```

`status` is required and must be exactly `confirmed` or `rejected`.

**Success Response — 200 OK:**

```json
{
  "success": true,
  "message": "Booking confirmed successfully.",
  "data": {
    "_id": "64b200000000000000000001",
    "approvalStatus": "confirmed"
  }
}
```

**Common Error Responses:**

```json
{
  "success": false,
  "message": "Invalid booking status.",
  "code": "VALIDATION_ERROR"
}
```

```json
{
  "success": false,
  "message": "Not authorized to update this booking.",
  "code": "FORBIDDEN"
}
```

## Storage

### POST /api/storage/check-in

**Summary:** Attendant check-in of produce for a confirmed booking.  
**Auth / Headers:** `Authorization: Bearer <token>`; attendant role required by controller  
**Path Parameters:** None  
**Query Parameters:** None

**Request Body:**

```json
{
  "bookingId": "64b200000000000000000001",
  "receivedQuantity": 2450,
  "notes": "A 50 kg discrepancy was noted."
}
```

`bookingId` and `receivedQuantity` are required. `notes` is optional.

**Success Response — 201 Created:**

```json
{
  "success": true,
  "message": "Produce checked in successfully.",
  "data": {
    "_id": "64b300000000000000000001",
    "booking": "64b200000000000000000001",
    "farmer": "64b000000000000000000001",
    "facility": "64b100000000000000000001",
    "quantityKg": 2500,
    "status": "checked_in"
  }
}
```

**Common Error Responses:**

```json
{
  "success": false,
  "message": "Only attendants can check in produce.",
  "code": "FORBIDDEN"
}
```

```json
{
  "success": false,
  "message": "Booking not found.",
  "code": "NOT_FOUND"
}
```

```json
{
  "success": false,
  "message": "Produce has already been checked in.",
  "code": "CONFLICT"
}
```

### GET /api/storage

**Summary:** Lists all storage records; restricted to attendants.  
**Auth / Headers:** `Authorization: Bearer <token>`; attendant role required  
**Path Parameters:** None  
**Query Parameters:** None  
**Request Body:** None

**Success Response — 200 OK:**

```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "_id": "64b300000000000000000001",
      "booking": "64b200000000000000000001",
      "facility": "64b100000000000000000001",
      "quantityKg": 2500,
      "status": "checked_in"
    }
  ]
}
```

**Common Error Responses:**

```json
{
  "success": false,
  "message": "Only attendants can view all storage records.",
  "code": "FORBIDDEN"
}
```

### GET /api/storage/my-storage

**Summary:** Lists storage records belonging to the authenticated farmer.  
**Auth / Headers:** `Authorization: Bearer <token>`  
**Path Parameters:** None  
**Query Parameters:** None  
**Request Body:** None

**Success Response — 200 OK:**

```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "_id": "64b300000000000000000001",
      "quantityKg": 2500,
      "status": "checked_in",
      "booking": "64b200000000000000000001",
      "facility": "64b100000000000000000001"
    }
  ]
}
```

**Common Error Responses:**

```json
{
  "success": false,
  "message": "Authentication required",
  "code": "UNAUTHORIZED"
}
```

### GET /api/storage/:id

**Summary:** Retrieves one storage record owned by the authenticated farmer.  
**Auth / Headers:** `Authorization: Bearer <token>`  
**Path Parameters:** `id` string, required — storage record MongoDB ID.  
**Query Parameters:** None  
**Request Body:** None

**Success Response — 200 OK:**

```json
{
  "success": true,
  "data": {
    "_id": "64b300000000000000000001",
    "booking": "64b200000000000000000001",
    "quantityKg": 2500,
    "status": "checked_in"
  }
}
```

**Common Error Responses:**

```json
{
  "success": false,
  "message": "Storage record not found.",
  "code": "NOT_FOUND"
}
```

### PATCH /api/storage/:id/extend

**Summary:** Requests a later storage end date.  
**Auth / Headers:** `Authorization: Bearer <token>`  
**Path Parameters:** `id` string, required — storage record MongoDB ID.  
**Query Parameters:** None

**Request Body:**

```json
{
  "newEndDate": "2026-12-27"
}
```

`newEndDate` is required and must parse as a valid date later than the current booking end date.

**Success Response — 200 OK:**

```json
{
  "success": true,
  "message": "Storage extension requested successfully.",
  "data": {
    "_id": "64b300000000000000000001",
    "status": "checked_in",
    "extensionRequest": {
      "newEndDate": "2026-12-27T00:00:00.000Z",
      "status": "pending",
      "requestedAt": "2026-12-15T10:30:00.000Z"
    }
  }
}
```

**Common Error Responses:**

```json
{
  "success": false,
  "message": "Provide a valid new end date.",
  "code": "VALIDATION_ERROR"
}
```

```json
{
  "success": false,
  "message": "Storage record not found.",
  "code": "NOT_FOUND"
}
```

### POST /api/storage/:id/checkout

**Summary:** Requests checkout for an active storage record.  
**Auth / Headers:** `Authorization: Bearer <token>`  
**Path Parameters:** `id` string, required — storage record MongoDB ID.  
**Query Parameters:** None  
**Request Body:** None

**Success Response — 200 OK:**

```json
{
  "success": true,
  "message": "Checkout requested successfully.",
  "data": {
    "_id": "64b300000000000000000001",
    "status": "checkout_requested"
  }
}
```

**Common Error Responses:**

```json
{
  "success": false,
  "message": "Active storage record not found.",
  "code": "NOT_FOUND"
}
```

### PATCH /api/storage/:id/confirm-checkout

**Summary:** Attendant confirmation of a requested produce checkout.  
**Auth / Headers:** `Authorization: Bearer <token>`; attendant role required  
**Path Parameters:** `id` string, required — storage record MongoDB ID.  
**Query Parameters:** None  
**Request Body:** None

**Success Response — 200 OK:**

```json
{
  "success": true,
  "message": "Checkout confirmed successfully.",
  "data": {
    "_id": "64b300000000000000000001",
    "status": "checked_out",
    "checkout": {
      "at": "2026-12-20T14:00:00.000Z",
      "by": "64b000000000000000000003"
    }
  }
}
```

**Common Error Responses:**

```json
{
  "success": false,
  "message": "Only attendants can confirm checkout.",
  "code": "FORBIDDEN"
}
```

```json
{
  "success": false,
  "message": "Checkout has not been requested.",
  "code": "VALIDATION_ERROR"
}
```

## Payments

### POST /api/payments/initiate

**Summary:** Creates a pending payment record for a booking.  
**Auth / Headers:** `Authorization: Bearer <token>`; farmer, trader, or operator role required  
**Path Parameters:** None  
**Query Parameters:** None

**Request Body:**

```json
{
  "bookingId": "64b200000000000000000001",
  "method": "bank_transfer",
  "amount": 625000,
  "transactionReference": "TXN-20261209-001"
}
```

`bookingId`, `method`, and `amount` are required by the service. `transactionReference` is optional. `amount` is a positive whole number in kobo. `method` is one of `card`, `mobile_money`, or `bank_transfer` in the active service implementation.

**Success Response — 201 Created:**

```json
{
  "success": true,
  "message": "Payment record created successfully.",
  "payment": {
    "_id": "64b400000000000000000001",
    "booking": "64b200000000000000000001",
    "amount": 625000,
    "method": "bank_transfer",
    "transactionReference": "TXN-20261209-001",
    "status": "pending"
  }
}
```

**Common Error Responses:**

```json
{
  "success": false,
  "message": "Invalid booking ID.",
  "code": "VALIDATION_ERROR"
}
```

```json
{
  "success": false,
  "message": "You can only pay for your own booking.",
  "code": "FORBIDDEN"
}
```

```json
{
  "success": false,
  "message": "Payment exceeds the outstanding booking balance.",
  "code": "VALIDATION_ERROR"
}
```

### POST /api/payments/:paymentId/confirm

**Summary:** Confirms a pending payment and updates booking balances.  
**Auth / Headers:** `Authorization: Bearer <token>`; operator role required  
**Path Parameters:** `paymentId` string, required — payment MongoDB ID.  
**Query Parameters:** None  
**Request Body:** None

**Success Response — 200 OK:**

```json
{
  "success": true,
  "message": "Payment confirmed successfully.",
  "payment": {
    "_id": "64b400000000000000000001",
    "status": "successful",
    "paidAt": "2026-12-09T10:30:00.000Z"
  },
  "outstandingFees": 0,
  "paymentStatus": "paid"
}
```

**Common Error Responses:**

```json
{
  "success": false,
  "message": "Only an operator can confirm payments.",
  "code": "FORBIDDEN"
}
```

```json
{
  "success": false,
  "message": "Only the facility operator can confirm this payment.",
  "code": "FORBIDDEN"
}
```

```json
{
  "success": false,
  "message": "Payment not found.",
  "code": "NOT_FOUND"
}
```

### GET /api/payments/my-payments

**Summary:** Lists payments for the authenticated farmer or trader.  
**Auth / Headers:** `Authorization: Bearer <token>`  
**Path Parameters:** None  
**Query Parameters:** None  
**Request Body:** None

**Success Response — 200 OK:**

```json
{
  "success": true,
  "payments": [
    {
      "_id": "64b400000000000000000001",
      "booking": "64b200000000000000000001",
      "amount": 625000,
      "method": "bank_transfer",
      "status": "successful"
    }
  ]
}
```

**Common Error Responses:**

```json
{
  "success": false,
  "message": "Authentication required",
  "code": "UNAUTHORIZED"
}
```

### GET /api/payments/history

**Summary:** Lists payment history for facilities operated by the authenticated user.  
**Auth / Headers:** `Authorization: Bearer <token>`  
**Path Parameters:** None  
**Query Parameters:** None  
**Request Body:** None

**Success Response — 200 OK:**

```json
{
  "success": true,
  "payments": [
    {
      "_id": "64b400000000000000000001",
      "booking": "64b200000000000000000001",
      "amount": 625000,
      "status": "successful"
    }
  ]
}
```

**Common Error Responses:**

```json
{
  "success": false,
  "message": "Authentication required",
  "code": "UNAUTHORIZED"
}
```

### GET /api/payments/:paymentId

**Summary:** Retrieves a payment for its owner or the relevant facility operator.  
**Auth / Headers:** `Authorization: Bearer <token>`  
**Path Parameters:** `paymentId` string, required — payment MongoDB ID.  
**Query Parameters:** None  
**Request Body:** None

**Success Response — 200 OK:**

```json
{
  "success": true,
  "payment": {
    "_id": "64b400000000000000000001",
    "booking": "64b200000000000000000001",
    "amount": 625000,
    "method": "bank_transfer",
    "status": "successful"
  }
}
```

**Common Error Responses:**

```json
{
  "success": false,
  "message": "Payment not found.",
  "code": "NOT_FOUND"
}
```

```json
{
  "success": false,
  "message": "You are not allowed to view this payment.",
  "code": "FORBIDDEN"
}
```

## Notifications

### GET /api/notifications

**Summary:** Lists notifications belonging to the authenticated user.  
**Auth / Headers:** `Authorization: Bearer <token>`  
**Path Parameters:** None  
**Query Parameters:** None  
**Request Body:** None

**Success Response — 200 OK:**

```json
{
  "success": true,
  "count": 1,
  "data": [
    {
      "_id": "64b500000000000000000001",
      "recipient": "64b000000000000000000001",
      "title": "Payment confirmed",
      "message": "Your storage payment has been confirmed.",
      "type": "payment",
      "isRead": false
    }
  ]
}
```

**Common Error Responses:**

```json
{
  "success": false,
  "message": "Authentication required",
  "code": "UNAUTHORIZED"
}
```

### PATCH /api/notifications/read-all

**Summary:** Marks all unread notifications for the authenticated user as read.  
**Auth / Headers:** `Authorization: Bearer <token>`  
**Path Parameters:** None  
**Query Parameters:** None  
**Request Body:** None

**Success Response — 200 OK:**

```json
{
  "success": true,
  "message": "All notifications marked as read.",
  "modifiedCount": 3
}
```

**Common Error Responses:**

```json
{
  "success": false,
  "message": "Authentication required",
  "code": "UNAUTHORIZED"
}
```

### GET /api/notifications/:id

**Summary:** Retrieves one notification owned by the authenticated user.  
**Auth / Headers:** `Authorization: Bearer <token>`  
**Path Parameters:** `id` string, required — notification MongoDB ID.  
**Query Parameters:** None  
**Request Body:** None

**Success Response — 200 OK:**

```json
{
  "success": true,
  "data": {
    "_id": "64b500000000000000000001",
    "title": "Payment confirmed",
    "message": "Your storage payment has been confirmed.",
    "isRead": false
  }
}
```

**Common Error Responses:**

```json
{
  "success": false,
  "message": "Notification not found.",
  "code": "NOT_FOUND"
}
```

### PATCH /api/notifications/:id/read

**Summary:** Marks one notification as read.  
**Auth / Headers:** `Authorization: Bearer <token>`  
**Path Parameters:** `id` string, required — notification MongoDB ID.  
**Query Parameters:** None  
**Request Body:** None

**Success Response — 200 OK:**

```json
{
  "success": true,
  "message": "Notification marked as read.",
  "data": {
    "_id": "64b500000000000000000001",
    "isRead": true
  }
}
```

**Common Error Responses:**

```json
{
  "success": false,
  "message": "Notification not found.",
  "code": "NOT_FOUND"
}
```

### DELETE /api/notifications/:id

**Summary:** Deletes one notification owned by the authenticated user.  
**Auth / Headers:** `Authorization: Bearer <token>`  
**Path Parameters:** `id` string, required — notification MongoDB ID.  
**Query Parameters:** None  
**Request Body:** None

**Success Response — 200 OK:**

```json
{
  "success": true,
  "message": "Notification deleted successfully."
}
```

**Common Error Responses:**

```json
{
  "success": false,
  "message": "Notification not found.",
  "code": "NOT_FOUND"
}
```

## Operators

### GET /api/operators/profile

**Summary:** Retrieves the authenticated operator profile.  
**Auth / Headers:** `Authorization: Bearer <token>`  
**Path Parameters:** None  
**Query Parameters:** None  
**Request Body:** None

**Success Response — 200 OK:**

```json
{
  "success": true,
  "data": {
    "_id": "64b000000000000000000002",
    "name": "Chinedu Operator",
    "email": "operator@example.com",
    "phone": "+2348098765432",
    "role": "operator"
  }
}
```

**Common Error Responses:**

```json
{
  "success": false,
  "message": "Operator not found.",
  "code": "NOT_FOUND"
}
```

### PATCH /api/operators/profile

**Summary:** Updates the authenticated operator's name and phone.  
**Auth / Headers:** `Authorization: Bearer <token>`  
**Path Parameters:** None  
**Query Parameters:** None

**Request Body:**

```json
{
  "name": "Chinedu A. Operator",
  "phone": "+2348098765432"
}
```

Both fields are optional in controller usage, although a profile update normally supplies one or both.

**Success Response — 200 OK:**

```json
{
  "success": true,
  "message": "Profile updated successfully.",
  "data": {
    "_id": "64b000000000000000000002",
    "name": "Chinedu A. Operator",
    "phone": "+2348098765432",
    "role": "operator"
  }
}
```

**Common Error Responses:**

```json
{
  "success": false,
  "message": "Operator not found.",
  "code": "NOT_FOUND"
}
```

### GET /api/operators/dashboard

**Summary:** Retrieves a confirmation response for the operator dashboard.  
**Auth / Headers:** `Authorization: Bearer <token>`  
**Path Parameters:** None  
**Query Parameters:** None  
**Request Body:** None

**Success Response — 200 OK:**

```json
{
  "success": true,
  "message": "Operator dashboard retrieved successfully."
}
```

**Common Error Responses:**

```json
{
  "success": false,
  "message": "Authentication required",
  "code": "UNAUTHORIZED"
}
```

## Attendants

> All attendant routes require `Authorization: Bearer <token>` and the `attendant` role.

### GET /api/attendants/profile

**Summary:** Retrieves the authenticated attendant profile.  
**Auth / Headers:** `Authorization: Bearer <token>`; attendant role required  
**Path Parameters:** None  
**Query Parameters:** None  
**Request Body:** None

**Success Response — 200 OK:**

```json
{
  "success": true,
  "data": {
    "_id": "64b000000000000000000003",
    "name": "Tunde Attendant",
    "email": "attendant@example.com",
    "phone": "+2348055551111",
    "role": "attendant"
  }
}
```

**Common Error Responses:**

```json
{
  "success": false,
  "message": "Authentication required",
  "code": "UNAUTHORIZED"
}
```

```json
{
  "success": false,
  "message": "You do not have permission to access this resource.",
  "code": "FORBIDDEN"
}
```

### PATCH /api/attendants/profile

**Summary:** Updates the authenticated attendant's name and phone.  
**Auth / Headers:** `Authorization: Bearer <token>`; attendant role required  
**Path Parameters:** None  
**Query Parameters:** None

**Request Body:**

```json
{
  "name": "Tunde A. Attendant",
  "phone": "+2348055551111"
}
```

Both fields are optional in controller usage.

**Success Response — 200 OK:**

```json
{
  "success": true,
  "message": "Profile updated successfully.",
  "data": {
    "_id": "64b000000000000000000003",
    "name": "Tunde A. Attendant",
    "phone": "+2348055551111",
    "role": "attendant"
  }
}
```

**Common Error Responses:**

```json
{
  "success": false,
  "message": "Attendant not found.",
  "code": "NOT_FOUND"
}
```

### GET /api/attendants/dashboard

**Summary:** Retrieves a confirmation response for the attendant dashboard.  
**Auth / Headers:** `Authorization: Bearer <token>`; attendant role required  
**Path Parameters:** None  
**Query Parameters:** None  
**Request Body:** None

**Success Response — 200 OK:**

```json
{
  "success": true,
  "message": "Attendant dashboard retrieved successfully."
}
```

**Common Error Responses:**

```json
{
  "success": false,
  "message": "Access denied. User role not found.",
  "code": "FORBIDDEN"
}
```

### POST /api/attendants/check-in

**Summary:** Checks produce into storage for a paid booking.  
**Auth / Headers:** `Authorization: Bearer <token>`; attendant role required  
**Path Parameters:** None  
**Query Parameters:** None

**Request Body:**

```json
{
  "bookingId": "64b200000000000000000001",
  "agreedQuantityKg": 2450,
  "discrepancyNote": "Measured 50 kg below the booked quantity."
}
```

`bookingId` and `agreedQuantityKg` are required. `discrepancyNote` is optional.

**Success Response — 201 Created:**

```json
{
  "success": true,
  "message": "Produce checked in successfully.",
  "data": {
    "booking": {
      "_id": "64b200000000000000000001",
      "lifecycleStatus": "checked_in",
      "agreedQuantityKg": 2450
    },
    "storage": {
      "_id": "64b300000000000000000001",
      "quantityKg": 2450,
      "status": "checked_in"
    }
  }
}
```

**Common Error Responses:**

```json
{
  "success": false,
  "message": "Booking must be paid before check-in.",
  "code": "VALIDATION_ERROR"
}
```

```json
{
  "success": false,
  "message": "Booking not found.",
  "code": "NOT_FOUND"
}
```

```json
{
  "success": false,
  "message": "Storage record already exists for this booking.",
  "code": "CONFLICT"
}
```

### POST /api/attendants/checkout

**Summary:** Confirms checkout for a booking whose produce checkout was requested.  
**Auth / Headers:** `Authorization: Bearer <token>`; attendant role required  
**Path Parameters:** None  
**Query Parameters:** None

**Request Body:**

```json
{
  "bookingId": "64b200000000000000000001"
}
```

`bookingId` is required and must be a valid MongoDB ObjectId.

**Success Response — 200 OK:**

```json
{
  "success": true,
  "message": "Produce checked out successfully.",
  "data": {
    "booking": {
      "_id": "64b200000000000000000001",
      "lifecycleStatus": "checked_out"
    },
    "storage": {
      "_id": "64b300000000000000000001",
      "status": "checked_out"
    }
  }
}
```

**Common Error Responses:**

```json
{
  "success": false,
  "message": "Checkout has not been requested for this booking.",
  "code": "VALIDATION_ERROR"
}
```

```json
{
  "success": false,
  "message": "Storage record not found.",
  "code": "NOT_FOUND"
}
```

## Lookups

### GET /api/lookup/regions

**Summary:** Lists the supported regions.  
**Auth / Headers:** None  
**Path Parameters:** None  
**Query Parameters:** None  
**Request Body:** None

**Success Response — 200 OK:**

```json
{
  "success": true,
  "data": ["Lagos", "Abuja", "Kano", "Rivers", "Ogun", "Kaduna", "Oyo", "Enugu"]
}
```

**Common Error Responses:**

```json
{
  "success": false,
  "message": "Route not found",
  "code": "NOT_FOUND"
}
```

### GET /api/lookup/produce-types

**Summary:** Lists accepted produce types.  
**Auth / Headers:** None  
**Path Parameters:** None  
**Query Parameters:** None  
**Request Body:** None

**Success Response — 200 OK:**

```json
{
  "success": true,
  "data": ["Tomatoes", "Onions", "Pepper", "Fish", "Yam", "Oranges", "Meat", "Pineapples", "Cabbage", "Carrots"]
}
```

**Common Error Responses:**

```json
{
  "success": false,
  "message": "Route not found",
  "code": "NOT_FOUND"
}
```

### GET /api/lookup/units

**Summary:** Lists accepted measurement units.  
**Auth / Headers:** None  
**Path Parameters:** None  
**Query Parameters:** None  
**Request Body:** None

**Success Response — 200 OK:**

```json
{
  "success": true,
  "data": [
    { "name": "Kilogram", "symbol": "kg" },
    { "name": "Gram", "symbol": "g" },
    { "name": "Liter", "symbol": "l" },
    { "name": "Metric Ton", "symbol": "tonne" }
  ]
}
```

**Common Error Responses:**

```json
{
  "success": false,
  "message": "Route not found",
  "code": "NOT_FOUND"
}
```

### GET /api/lookup/roles

**Summary:** Lists supported user roles.  
**Auth / Headers:** None  
**Path Parameters:** None  
**Query Parameters:** None  
**Request Body:** None

**Success Response — 200 OK:**

```json
{
  "success": true,
  "data": ["farmer", "trader", "operator", "attendant"]
}
```

**Common Error Responses:**

```json
{
  "success": false,
  "message": "Route not found",
  "code": "NOT_FOUND"
}
```

## Shared Error Format

The global error handler returns:

```json
{
  "success": false,
  "message": "An unexpected error occurred",
  "code": "SERVER_ERROR"
}
```

Authentication middleware responses:

```json
{
  "success": false,
  "message": "Authentication required",
  "code": "UNAUTHORIZED"
}
```

Role authorization responses:

```json
{
  "success": false,
  "message": "You do not have permission to perform this action",
  "code": "FORBIDDEN"
}
```
