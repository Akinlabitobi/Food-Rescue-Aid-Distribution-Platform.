# AB-HUB Database Schema (PostgreSQL + PostGIS) v1.0

## Extensions
```sql
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "postgis";
```

## Enum Types
```sql
CREATE TYPE org_type_enum AS ENUM ('DONOR', 'RECIPIENT', 'LOGISTICS');
CREATE TYPE org_verification_enum AS ENUM ('UNVERIFIED', 'PENDING', 'VERIFIED', 'REJECTED');
CREATE TYPE storage_condition_enum AS ENUM ('AMBIENT', 'CHILLED', 'FROZEN');
CREATE TYPE listing_status_enum AS ENUM ('DRAFT', 'AVAILABLE', 'MATCHED', 'IN_TRANSIT', 'COMPLETED', 'EXPIRED', 'CANCELLED');
CREATE TYPE request_urgency_enum AS ENUM ('NORMAL', 'URGENT', 'CRITICAL');
CREATE TYPE delivery_status_enum AS ENUM ('PENDING_PICKUP', 'PICKED_UP', 'IN_TRANSIT', 'DELIVERED', 'FAILED');
CREATE TYPE audit_action_enum AS ENUM (
  'ORG_CREATE', 'ORG_UPDATE', 'ORG_VERIFY', 'USER_REGISTER',
  'DONATION_CREATE', 'DONATION_UPDATE', 'MATCH_ACCEPT', 'MATCH_DECLINE',
  'DELIVERY_START', 'DELIVERY_COMPLETE', 'DELIVERY_FAIL',
  'PAYMENT_INITIATE', 'PAYMENT_SUCCESS', 'PAYMENT_FAIL',
  'MODERATION_FLAG', 'MODERATION_REVIEW'
);
```

## 1. Organizations Table
```sql
CREATE TABLE organizations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    type org_type_enum NOT NULL,
    cac_rc_number VARCHAR(100),                     -- CAC RC number for NGOs/Companies
    verification_status org_verification_enum DEFAULT 'UNVERIFIED',
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    state VARCHAR(100) NOT NULL,                  -- e.g., "Lagos", "Abuja", "Oyo"
    lga VARCHAR(100) NOT NULL,                    -- e.g., "Ibadan North", "Agege"
    address TEXT NOT NULL,
    location GEOGRAPHY(Point, 4326) NOT NULL,     -- WGS-84 point of org headquarters
    cac_document_url TEXT,                         -- Uploaded CAC certificate URL
    nin_verified BOOLEAN DEFAULT FALSE,
    safety_rating DECIMAL(3, 2) DEFAULT 5.00,     -- 0.00 to 5.00, tracked per org
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Spatial index for fast proximity + LGA filtering
CREATE INDEX idx_organizations_location ON organizations USING GIST (location);
CREATE INDEX idx_organizations_state_lga ON organizations (state, lga);
CREATE INDEX idx_organizations_type ON organizations (type);
CREATE INDEX idx_organizations_verified ON organizations (verification_status);
```

## 2. Users Table
```sql
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    org_id UUID REFERENCES organizations(id) ON DELETE CASCADE,
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(20) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,          -- Argon2 or bcrypt
    is_active BOOLEAN DEFAULT TRUE,
    role VARCHAR(50) DEFAULT 'member',             -- 'admin', 'member', 'driver'
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for common lookups
CREATE INDEX idx_users_org ON users (org_id);
CREATE INDEX idx_users_email ON users (email);
CREATE INDEX idx_users_phone ON users (phone);
```

## 3. Donation Listings Table
```sql
CREATE TABLE donation_listings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    donor_org_id UUID REFERENCES organizations(id) ON DELETE RESTRICT,
    created_by_user_id UUID REFERENCES users(id),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    storage_condition storage_condition_enum NOT NULL DEFAULT 'AMBIENT',
    cooked_or_prepared_at TIMESTAMPTZ,              -- When food was prepared/cooked
    expires_at TIMESTAMPTZ NOT NULL,                -- Deadline for pickup
    pickup_window_start TIMESTAMPTZ NOT NULL,       -- Earliest pickup allowed
    pickup_window_end TIMESTAMPTZ NOT NULL,         -- Latest pickup allowed
    pickup_location GEOGRAPHY(Point, 4326) NOT NULL, -- Where driver picks up
    status listing_status_enum DEFAULT 'AVAILABLE',
    food_safety_confirmed BOOLEAN DEFAULT FALSE,    -- Donor confirmed safety checklist
    qr_code_hash VARCHAR(255) UNIQUE,               -- Hash for batch QR code
    claimed_by_match_id UUID REFERENCES donation_matches(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Spatial index + status + expiry indexes
CREATE INDEX idx_donation_listings_location ON donation_listings USING GIST (pickup_location);
CREATE INDEX idx_donation_listings_status ON donation_listings (status);
CREATE INDEX idx_donation_listings_expires ON donation_listings (expires_at);
CREATE INDEX idx_donation_listings_donor ON donation_listings (donor_org_id);
CREATE INDEX idx_donation_listings_safety ON donation_listings (food_safety_confirmed);
```

## 4. Donation Items (Individual SKUs within a Listing)
```sql
CREATE TABLE donation_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    listing_id UUID REFERENCES donation_listings(id) ON DELETE CASCADE,
    item_name VARCHAR(255) NOT NULL,               -- e.g., "Fresh Chicken", "Bread Loaves"
    quantity DECIMAL(10, 2) NOT NULL,              -- e.g., 5.50 (kg), 20 (portions)
    unit VARCHAR(50) NOT NULL,                     -- 'kg', 'cartons', 'portions', 'loaves'
    estimated_servings INT NOT NULL,               -- derived from quantity & unit
    qr_code_hash VARCHAR(255) UNIQUE              -- per-item QR hash
);

-- Index for batch retrieval
CREATE INDEX idx_donation_items_listing ON donation_items (listing_id);
```

## 5. Food Requests (Recipient Demand)
```sql
CREATE TABLE food_requests (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    recipient_org_id UUID REFERENCES organizations(id) ON DELETE RESTRICT,
    requested_by_user_id UUID REFERENCES users(id),
    beneficiary_count INT NOT NULL,                -- Number of people to feed
    required_by TIMESTAMPTZ NOT NULL,              -- Latest acceptable delivery time
    urgency request_urgency_enum DEFAULT 'NORMAL',
    delivery_location GEOGRAPHY(Point, 4326) NOT NULL, -- Where food is needed
    status VARCHAR(50) DEFAULT 'OPEN',             -- 'OPEN', 'MATCHED', 'CANCELLED', 'FULFILLED'
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for urgent matching + geography
CREATE INDEX idx_food_requests_urgency ON food_requests (urgency);
CREATE INDEX idx_food_requests_location ON food_requests USING GIST (delivery_location);
CREATE INDEX idx_food_requests_recipient ON food_requests (recipient_org_id);
```

## 6. Donation Matches (Geo-Matching Results)
```sql
CREATE TABLE donation_matches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    listing_id UUID REFERENCES donation_listings(id) ON DELETE RESTRICT,
    request_id UUID REFERENCES food_requests(id) ON DELETE RESTRICT,
    distance_km DECIMAL(6, 2) NOT NULL,             -- Calculated haversine distance
    matched_at TIMESTAMPTZ DEFAULT NOW(),
    accepted_at TIMESTAMPTZ,                        -- When logistics org accepted
    status VARCHAR(50) DEFAULT 'PENDING',           -- 'PENDING', 'ACCEPTED', 'EXPIRED'
    donor_rating DECIMAL(3, 2),                     -- Post-delivery donor rating (0-5)
    recipient_rating DECIMAL(3, 2)                  -- Post-delivery recipient rating (0-5)
);

-- Indexes for match lifecycle
CREATE INDEX idx_donation_matches_listing ON donation_matches (listing_id);
CREATE INDEX idx_donation_matches_request ON donation_matches (request_id);
CREATE INDEX idx_donation_matches_status ON donation_matches (status);
```

## 7. Deliveries (Fulfillment Lifecycle)
```sql
CREATE TABLE deliveries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    match_id UUID REFERENCES donation_matches(id) ON DELETE RESTRICT,
    logistics_org_id UUID REFERENCES organizations(id), -- The accepting logistics org
    driver_user_id UUID REFERENCES users(id),           -- Assigned driver
    pickup_otp VARCHAR(6) NOT NULL,                     -- 6-digit OTP at pickup
    delivery_otp VARCHAR(6) NOT NULL,                   -- 6-digit OTP at delivery
    proof_of_delivery_photo_url TEXT,                  -- S3 or local path
    status delivery_status_enum DEFAULT 'PENDING_PICKUP',
    started_at TIMESTAMPTZ,                             -- When driver accepted pickup
    completed_at TIMESTAMPTZ,                           -- When delivery marked complete
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for driver + match lifecycle
CREATE INDEX idx_deliveries_match ON deliveries (match_id);
CREATE INDEX idx_deliveries_driver ON deliveries (driver_user_id);
CREATE INDEX idx_deliveries_status ON deliveries (status);
```

## 8. Audit Logs (Immutable Trail)
```sql
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    action audit_action_enum NOT NULL,
    entity_name VARCHAR(100) NOT NULL,               -- e.g., 'DonationListing', 'User', 'Delivery'
    entity_id UUID NOT NULL,
    payload JSONB,                                    -- Flexible extra data
    ip_address VARCHAR(45),                           -- Client IP
    user_agent TEXT,                                  -- Browser/APP user agent
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Index for audit query performance
CREATE INDEX idx_audit_entity ON audit_logs (entity_name, entity_id);
CREATE INDEX idx_audit_created ON audit_logs (created_at DESC);
```

## 9. Payment Transactions (Paystack/Flutterwave)
```sql
CREATE TABLE payment_transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users(id),
    organization_id UUID REFERENCES organizations(id),
    amount_cents BIGINT NOT NULL,                    -- Amount in Kobo (NGN smallest unit)
    currency CHAR(3) DEFAULT 'NGN',
    provider VARCHAR(50) NOT NULL,                   -- 'paystack' or 'flutterwave'
    provider_transaction_id VARCHAR(100) NOT NULL,   -- External gateway ref
    status VARCHAR(50) DEFAULT 'PENDING',            -- 'PENDING', 'SUCCESS', 'FAILED', 'REFUNDED'
    description VARCHAR(255),                        -- e.g., 'CSR Subscription', 'Delivery Tip'
    receipt_url TEXT,                                -- Generated receipt PDF URL
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_payment_user ON payment_transactions (user_id);
CREATE INDEX idx_payment_org ON payment_transactions (organization_id);
CREATE INDEX idx_payment_provider ON payment_transactions (provider);
CREATE INDEX idx_payment_status ON payment_transactions (status);
```

## 10. SMS Notification Logs
```sql
CREATE TABLE sms_notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    recipient_phone VARCHAR(20) NOT NULL,
    sender_id VARCHAR(20) NOT NULL,                  -- Termii sender ID
    message TEXT NOT NULL,
    status VARCHAR(50) DEFAULT 'QUEUED',             -- 'QUEUED', 'SENT', 'DELIVERED', 'FAILED'
    provider_message_id VARCHAR(100),                -- External gateway msg ID
    created_at TIMESTAMPTZ DEFAULT NOW(),
    delivered_at TIMESTAMPTZ
);

-- Index
CREATE INDEX idx_sms_status ON sms_notifications (status, created_at);
```
