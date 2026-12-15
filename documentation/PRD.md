# Parivaar — Product Requirements Document

**Version:** 1.0 · **Status:** Initial Product Specification · **Platform:** Android, iOS, Web Admin Dashboard
**Initial market:** India · **Type:** Multi-apartment community management platform

---

## 1. Product overview

Parivaar is a multi-apartment community management platform. It connects residents,
committee members, facility managers, service providers and the central Parivaar
team in one place.

**Residents** raise and track complaints, pay maintenance bills, receive
announcements, register for events, read apartment information, and find service
providers and household workers.

**Apartment administrators** manage flats and residents, committee members and
their responsibilities, complaints, maintenance bills, events and announcements,
apartment records and reports.

Parivaar is one central platform that supports many independent apartment
communities.

### 1.1 Vision

To become a trusted digital platform for apartment communities, making
residential life more organised, transparent and convenient.

### 1.2 Goals

1. Make apartment management easier.
2. Improve communication between residents and committees.
3. Make complaint resolution transparent.
4. Simplify maintenance billing and payments.
5. Bring events and activities into one platform.
6. Create a consent-based shared service-provider directory.
7. Scale beyond India.

---

## 2. Target users

| User | Main capabilities |
|---|---|
| Resident (owner, tenant, family member) | Apartment information, bills, payments, complaints, announcements, events, worker directory, own profile and memberships |
| Committee member (President, Secretary, Treasurer, Maintenance Secretary, Cultural Secretary, Facility Manager, Security Manager, custom) | Assigned management functions, complaints, announcements, events, permitted reports |
| Apartment admin | Apartment setup, towers and flats, resident invitations, committee assignment, roles and permissions, modules, apartment reports |
| Parivaar super admin | Create and manage communities, admin accounts, usage monitoring, subscriptions, global settings, platform support, audit review. No automatic access to private apartment data; sensitive access is audited |
| Service provider / worker (electrician, plumber, carpenter, housekeeping, cook, driver, security, appliance repair) | Listed in the shared directory, only with consent |

---

## 3. Platform structure

- **A. Resident mobile app** — Android and iOS.
- **B. Apartment admin web dashboard** — admins, committee members, facility managers.
- **C. Parivaar super admin dashboard** — central team.

Web dashboards must be responsive.

---

## 4. Core requirements

### 4.1 Authentication and account management

- Login with mobile number and OTP.
- Secure account creation, profile management, account recovery.
- Password or extra authentication where required.
- Logout and session management.
- One account, multiple apartment memberships; select an apartment after login.
- Owner, tenant and family-member relationships.
- Access to one apartment never grants access to another.

### 4.2 Apartment management

Apartment name and address, logo and contacts, towers and blocks, floors, flats
(number and occupancy), owner and tenant information, resident invitations,
membership approval and removal, apartment settings. A user may belong to more
than one flat or apartment when authorised.

### 4.3 Roles and permissions

Configurable roles, not only fixed roles.

Default roles: President, Secretary, Treasurer, Maintenance Secretary, Cultural
Secretary, Facility Manager, Apartment Admin. Custom roles are allowed.

Example permissions: `complaint.view`, `complaint.manage`, `invoice.view`,
`invoice.create`, `payment.reconcile`, `announcement.create`, `event.manage`,
`report.finance.view`, `resident.manage`.

Requirements: create custom roles, assign permissions to roles, assign roles to
users, restrict access by apartment, allow role changes, keep an audit history of
permission changes.

### 4.4 Complaint management

Residents: create a complaint, choose a category, add title and description,
upload photos or videos, pick a flat or common area, view history, track status,
comment, reopen eligible complaints, give feedback after resolution.

Categories: plumbing, electrical, housekeeping, lift, security, water supply,
parking, common area, maintenance, other.

Statuses: submitted, under review, assigned, in progress, on hold, resolved,
closed, reopened.

Admins: view complaints, assign to staff or service providers, set priority, add
internal notes, update status, upload resolution evidence, view reports.

### 4.5 Maintenance billing and payments

Residents: current and previous bills, due dates, outstanding balance, online
payment, receipts, payment history.

Admins: create invoices, configure billing periods, add line items, apply eligible
late fees, track unpaid invoices, view payment reports, reconcile payments,
generate receipts.

Payment methods: UPI, debit and credit cards, net banking. Gateways to evaluate:
Razorpay, Cashfree.

Payment requirements: verify status on the backend, verify webhooks, prevent
duplicate processing, keep a reliable ledger, support failed and pending states,
support reconciliation and refunds.

### 4.6 Announcements and notifications

Publish announcements about water supply, maintenance reminders, lift maintenance,
security updates, general meetings, festivals.

Audience: entire apartment, selected towers, floors or flats, owners, tenants,
committee members.

Channels: mobile push, in-app, email or SMS where configured. Past announcements
stay visible to residents.

### 4.7 Events and community activities

Admin: create events with title, description, date, time, location and images; set
capacity; manage registrations; update or cancel events.

Residents: browse upcoming events, view details, register, cancel where permitted,
see registration status.

No duplicate registrations. No registrations beyond capacity.

### 4.8 Shared worker and service provider directory

Directory across participating communities. Fields: name, category, contact where
consented, service area, languages, experience, availability, community
recommendations, verification status.

Visibility: only one apartment, selected apartments, or all participating
apartments.

Requirements: consent before publishing personal information, correction requests,
report and removal process, clear separation of community recommendations from
verified identity or documents, no sensitive personal data by default.

### 4.9 Document management

Upload and download apartment documents (rules, minutes, notices, forms,
maintenance documents, policies), categorise them, control access by role, keep
them private, keep history where appropriate.

### 4.10 Facility booking (after MVP)

Facilities such as clubhouse, party hall, courts, guest rooms. Show availability
and slots, take bookings, prevent double bookings, support approval, cancellation
policies and payments.

### 4.11 Reports and analytics

Apartment: total flats, occupied and vacant flats, total residents, pending and
resolved complaints, maintenance collection, outstanding payments, event
registrations, facility bookings.

Platform: total communities, active users, usage, subscription status, support
requests.

---

## 5. User journeys

**Resident:** install → login with mobile and OTP → select apartment → dashboard →
bills, announcements, events → raise complaint or pay → notifications.

**Apartment admin:** receive account → create apartment profile → add towers,
floors, flats → invite residents → create committee roles → assign permissions →
manage complaints, payments, announcements.

**Parivaar super admin:** log in → create apartment community → assign apartment
admin → configure subscription → monitor onboarding → handle support.

---

## 6. Application screens

**Resident mobile app (23):** splash, login, OTP verification, apartment
selection, home dashboard, my profile, my flats, complaints, create complaint,
complaint details, maintenance bills, payment checkout, payment history,
announcements, events, event details, event registration, worker directory, worker
details, documents, notifications, settings, help and support.

**Apartment admin dashboard (16):** overview, apartment setup, towers and flats,
residents, committee members, roles and permissions, complaints, maintenance
billing, payments, announcements, events, worker directory, documents, facilities,
reports, apartment settings.

**Parivaar super admin dashboard (10):** platform overview, apartment management,
apartment administrators, user management, subscription management, platform
support, global worker directory oversight, platform reports, audit logs, global
settings.

---

## 7. Technical requirements

### 7.1 Recommended stack

| Component | Technology |
|---|---|
| Mobile | React Native + Expo, TypeScript |
| Admin dashboard | Next.js + React |
| Backend | Node.js + NestJS |
| Database | PostgreSQL |
| Cache and jobs | Redis + BullMQ |
| Files | AWS S3-compatible storage |
| Push | Firebase Cloud Messaging |
| Payments | Razorpay or Cashfree |
| Hosting | AWS |
| Source control | GitHub |
| CI/CD | GitHub Actions |
| Monitoring | Sentry and OpenTelemetry |

### 7.2 Architecture

Multi-tenant: one platform, many communities, isolated data and permissions.

- Every apartment-owned record carries the apartment.
- The backend checks membership and permissions.
- No user reads another apartment's private records without explicit authorisation.
- Consider database-level isolation on top of backend checks.
- Sensitive actions go to audit logs.

### 7.3 Project structure

```text
Parivaar/
├── apps/
│   ├── mobile/
│   ├── admin-web/
│   ├── super-admin/
│   └── api/
├── packages/
│   ├── shared-types/
│   ├── api-client/
│   ├── validation/
│   ├── design-tokens/
│   └── shared-config/
├── infrastructure/
└── documentation/
```

### 7.4 Entities

users, apartments, apartment_memberships, towers, flats, flat_residents, roles,
permissions, role_permissions, complaints, complaint_comments,
complaint_attachments, maintenance_invoices, invoice_items, payments,
payment_ledger, workers, worker_listings, worker_consents, events,
event_registrations, announcements, notifications, documents, facilities,
facility_bookings, subscriptions, audit_logs.

---

## 8. Security and privacy

Secure authentication; role-based access control; apartment-level isolation;
secure APIs; HTTPS; private document storage; payment gateway verification;
protection against duplicate transactions; audit logs; backups; secure account
recovery; rate limiting; worker consent and privacy controls; data deletion and
retention policies.

A privacy and legal review for Indian data protection requirements is required
before launch.

---

## 9. Non-functional requirements

| Area | Requirement |
|---|---|
| Performance | Common screens load quickly on normal networks |
| Scalability | Grow with apartments, flats and users |
| Availability | Monitored service with recovery procedures |
| Security | Enforce authentication, permissions, tenant isolation |
| Usability | Simple for non-technical residents |
| Compatibility | Current Android and iOS versions chosen for launch |
| Accessibility | Readable text, clear contrast, accessible controls |
| Reliability | No duplicate payments or registrations |
| Maintainability | Modular code and documented APIs |
| Monitoring | Errors, performance and background jobs |

---

## 10. MVP scope

**Phase 1 (MVP):** login and OTP, apartment selection, apartment and flat
management, resident management, committee roles and permissions, complaints,
maintenance billing, online payments, receipts and history, announcements, push
notifications, super admin dashboard.

**Phase 2:** events and registrations, worker directory, documents, detailed
reports, better communication.

**Phase 3:** facility booking, advanced analytics, subscription automation,
integrations, international expansion.

---

## 11. Acceptance criteria

- **Access:** login and apartment selection work for authorised users; memberships
  switch cleanly; no access to another apartment's private data.
- **Residents:** admins create flats, invite residents, approve and manage
  membership.
- **Roles:** admins create custom roles and assign permissions; users cannot act
  outside their permissions.
- **Complaints:** residents submit; admins assign and update; residents track
  status; history is kept.
- **Payments:** invoice visible; supported payment completes; verified payments
  update the invoice; duplicate webhooks create no duplicate records; receipt
  available.
- **Announcements and events:** authorised publishing reaches the right audience;
  registration works; duplicate registrations are prevented.
- **Worker directory:** listings need consent; visibility is enforced; users can
  report inaccurate information.
- **Security:** apartment data stays isolated; sensitive actions are logged;
  private documents stay private.

---

## 12. Success metrics

Communities onboarded, active residents, monthly active users, onboarding
completion rate, complaints submitted, average resolution time, share of bills
paid online, payment success rate, event registrations, active worker listings,
admin retention, resident satisfaction. Targets are agreed before launch.

---

## 13. Launch requirements (Google Play)

Android app complete and tested on supported devices; production backend and
database; authentication and payment gateway configured; privacy policy; Play Data
Safety disclosures; icon and screenshots; store description; signed AAB; required
Play testing; critical bugs fixed; submitted for review. iOS needs a separate App
Store submission.

---

## 14. Open business decisions

1. Pricing model: per apartment, per flat, or other.
2. Join method: invitation code, admin approval, or both.
3. Maintenance charge basis: per flat, per square foot, or custom rules.
4. Settlement: each apartment's own bank account, or another arrangement.
5. Worker profiles: worker self-service, or admin-created only.
6. Custom resident home screen: allowed or not.
7. Launch languages.
8. Complaint escalation and SLA rules.
9. Initial subscription plans and feature limits.

The defaults currently used in this repository are listed in the root
[README](../README.md#decisions-taken-for-the-scaffold).

---

## 15. Final product definition

Parivaar is a multi-tenant apartment community management platform with one
central platform, many independent communities, one account with access to
authorised apartments, configurable committee roles, resident mobile apps,
apartment admin dashboards, a super admin dashboard, complaints, maintenance
billing and payments, announcements and events, and a consent-based shared
service-provider directory.

**Primary objective:** build a secure, easy-to-use, scalable platform, launch the
first Android version in India, validate with real communities, and expand from
feedback.
