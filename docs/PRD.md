# AB-HUB Product Requirements Document (PRD) v1.0

## Product Vision
**Zero edible food waste in major Nigerian urban centers.** AB-HUB enables rapid, geo-matched redistribution of surplus food from donors (hotels, bakeries, farms) to verified recipient organizations (orphanages, community kitchens, IDP camps) across Lagos, Abuja, Ibadan, Port Harcourt, Kano, and Enugu.

## Core Objectives
1. **Speed**: Sub-30-minute geo-matching of perishable listings with nearest verified recipients.
2. **Trust**: CAC/NIN verification, food safety checklists, and SMS-backed proof-of-delivery (PoD).
3. **Localization**: LGA/State spatial indexing, NGN payment integration (Paystack/Flutterwave), SMS fallback via Termii.
4. **Transparency**: ESG impact tracking (KG saved, meals provided, CO₂e avoided) with CSV/PDF exports.

## User Roles & Personas

| Role | Description | Core Goals |
| :--- | :--- | :--- |
| **Food Donor** (Commercial/Individual) | Hotels, bakeries, farms, supermarkets, corporate canteens. | List surplus food before expiration, receive CSR impact docs, claim goodwill. |
| **Recipient Org** (Charity/Kitchen) | Orphanages, soup kitchens, NGOs, IDP camps. | Receive timely alerts, request urgent aid, track inbound deliveries. |
| **Logistics Driver** | Independent dispatchers, volunteer riders, van drivers. | Receive route assignments, complete pickup/delivery checklist, capture QR/OTP PoD. |
| **Platform Admin / Moderator** | Safety reviewers, CAC validators, system health. | Verify org identity, review flagged items, manage platform parameters. |

## Key Modules & Functional Scope

| Module | Purpose | Core Features |
| :--- | :--- | :--- |
| `accounts/` | Multi-tenant Identity | CAC upload, NIN verification, Org profile (Donor/Recipient/Logistics), Branch/LGA management. |
| `authorization/` | RBAC + ABAC Guards | Role-based access, organization-level isolation, permission policy rules. |
| `donations/` | Food Supply | Listing creation (category, shelf life, storage condition, pickup window), food safety confirmation, batch QR codes. |
| `requests/` | Demand & Relief | Recipient claim requests, urgency levels (NORMAL/URGENT/CRITICAL), beneficiary headcount, delivery location. |
| `matching/` | Geo-Matching Engine | PostGIS radial distance & LGA matching, priority scoring (urgency × proximity × shelf-life remaining). |
| `inventory/` | Stock & Batch Control | QR code generation, storage tagging (Ambient/Chilled/Frozen), waste/expiration logging state machine. |
| `logistics/` | Route & Fulfillment | Dispatch assignment, 6-digit OTP verification, pickup/delivery state machine, proof-of-delivery (Photo + OTP/QR). |
| `notifications/` | Multi-channel Messaging | SMS (Termii/Africa's Talking), WhatsApp API, Email (Resend/NodeMailer), Web Push, in-app alerts. |
| `messaging/` | Secure Communication | Masked WebSocket/REST chat between assigned Donor, Recipient, and Logistics Driver per active delivery. |
| `payments/` | Subscriptions & Micro-fees | Paystack/Flutterwave NGN payments for CSR subscriptions, delivery fee subsidies, donor receipts, driver tips. |
| `analytics/` | Impact Dashboard | Aggregate metrics (KG saved, meals provided, carbon offset calculation); CSV/PDF export generation. |
| `moderation/` | Safety Guard | Incident reporting for spoiled food/no-shows, donor safety rating system, admin review queue, auto-block after 3 flags. |
| `admin/` | Platform Management | User/Org suspension, CAC verification workflow, audit log viewer, platform parameter config. |
| `mobile/` | Dispatcher PWA | Mobile-optimized PWA for drivers with offline QR scanner, camera integration, OTP entry. |
| `developer-ops/` | Observability | Health checks, API metrics (Prometheus-style), BullMQ background job queue monitor, Sentry error tracking. |

## Nigerian Market Requirements
- **Geo**: LGA (Local Government Area) + State-level indexing via PostgreSQL/PostGIS.
- **Connectivity**: Intermittent mobile data → PWA offline mode, SMS alerts fallback.
- **Trust**: CAC registration mandatory for Donor orgs; NIN verification for new users.
- **Payments**: NGN currency, Paystack/Flutterwave integration for CSR subscriptions and delivery tips.
- **Cold-chain**: Ambient/Chilled/Frozen storage condition tagging with expiry-aware matching.

## Success Metrics (ESG Impact)
- **KG of food saved** per month (auto-calculated from listing quantities).
- **Meals provided** to verified beneficiary organizations.
- **CO₂e avoided** via redistribution vs. waste disposal.
- **LGA heatmaps** of surplus vs. demand density.
- **Donor safety rating** (0–5 scale, tracked per org).
