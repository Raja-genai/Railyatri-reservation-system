# Software Requirements Specification

## Railyatri — Online Train Reservation System

---

| Field | Details |
|---|---|
| **Project Name** | Railyatri — Train Reservation System |
| **Version** | 1.0 |
| **Date** | April 5, 2026 |
| **Status** | Final |
| **Prepared By** | Railyatri Development Team |

---

## Table of Contents

- [1 Introduction](#1-introduction)
  - [1.1 Purpose](#11-purpose)
  - [1.2 Document Conventions](#12-document-conventions)
  - [1.3 Project Scope](#13-project-scope)
  - [1.4 References](#14-references)
- [2 System Description](#2-system-description)
- [3 Functional Requirements](#3-functional-requirements)
  - [3.1 System Features](#31-system-features)
  - [3.2 Use Cases](#32-use-cases)
  - [3.3 Entity Relationship Diagrams](#33-entity-relationship-diagrams)
  - [3.4 Data Dictionary](#34-data-dictionary)
- [4 External Interface Requirements](#4-external-interface-requirements)
- [5 Technical Requirements (Non-Functional)](#5-technical-requirements-non-functional)
- [6 Open Issues](#6-open-issues)

---

## 1 Introduction

### 1.1 Purpose

The purpose of this Software Requirements Specification (SRS) document is to describe the complete functional and non-functional requirements of the **Railyatri Online Train Reservation System**. This document is intended for the development team, project stakeholders, and academic evaluators. It defines what the system shall do and the constraints under which it must operate.

The Railyatri system enables passengers to search for trains, select coaches and seats using an interactive visual UI, enter passenger details, confirm bookings, and cancel reservations — all through a modern web interface. It also provides a secure admin dashboard for managing trains, monitoring analytics, and overseeing all bookings.

### 1.2 Document Conventions

| Convention | Meaning |
|---|---|
| **Bold** | Key terms, field names, or emphasis |
| `monospace` | Code, API endpoints, field values |
| FR-XXX | Functional Requirement identifier |
| NFR-XXX | Non-Functional Requirement identifier |
| [Admin] | Feature restricted to admin users only |
| [User] | Feature available to registered users |

Priority levels used in this document:
- **High** — Must be implemented for core functionality
- **Medium** — Important but not blocking
- **Low** — Nice to have / future enhancement

### 1.3 Project Scope

**In Scope:**
- User registration and login with JWT-based authentication
- Role-based access control (User / Admin)
- Train search by source, destination, and date
- Visual multi-coach seat selection (General, 3E, 3A, 2A, 1A)
- Dynamic pricing per coach class
- Passenger details entry and booking confirmation
- Booking cancellation with seat restoration
- Email notifications for booking confirmation and cancellation
- Admin dashboard: CRUD for trains, analytics, full booking oversight

**Out of Scope:**
- Real payment gateway integration (payments are simulated)
- Mobile application (iOS/Android)
- Waitlist / tatkal quota management
- Multiple languages (English only in v1.0)
- Third-party train data APIs (IRCTC integration)

### 1.4 References

| # | Reference |
|---|---|
| 1 | IEEE Std 830-1998 — Recommended Practice for SRS |
| 2 | Indian Railways Coach & Berth Configuration Standards |
| 3 | Express.js Documentation — https://expressjs.com |
| 4 | MongoDB Documentation — https://www.mongodb.com/docs |
| 5 | JSON Web Tokens — https://jwt.io |
| 6 | Nodemailer Documentation — https://nodemailer.com |
| 7 | bcrypt npm package — https://www.npmjs.com/package/bcrypt |

---

## 2 System Description

Railyatri is a full-stack web application built on the **MEVN-lite** stack (MongoDB, Express, Vanilla JS, Node.js). It simulates a real-world Indian Railways reservation portal with an authentic multi-coach booking experience.

The system follows the **MVC (Model–View–Controller)** architectural pattern, with a RESTful backend API consumed by a vanilla JavaScript frontend served as static files.

### System Architecture Diagram

```mermaid
graph TB
    subgraph CLIENT["🖥️ Client Layer (Browser)"]
        A[index.html\nLanding Page]
        B[auth.html\nLogin / Register]
        C[dashboard.html\nTrain Search & Booking]
        D[bookings.html\nMy Bookings]
        E[admin.html\nAdmin Dashboard]
        F[app.js + train.js\nFrontend Logic]
    end

    subgraph SERVER["⚙️ Server Layer (Node.js + Express)"]
        G[server.js\nEntry Point]
        H[routes/auth.js]
        I[routes/trains.js]
        J[routes/bookings.js]
        K[authMiddleware.js\nJWT + Admin Guard]
        L[authController.js]
        M[trainController.js]
        N[bookingController.js]
        O[emailService.js\nNodemailer]
    end

    subgraph DB["🗄️ Database Layer (MongoDB)"]
        P[(users\ncollection)]
        Q[(trains\ncollection)]
        R[(bookings\ncollection)]
    end

    CLIENT -->|HTTP REST fetch API| G
    G --> H --> K --> L
    G --> I --> K --> M
    G --> J --> K --> N
    N --> O
    L --> P
    M --> Q
    N --> P
    N --> Q
    N --> R
```

### Key System Characteristics

| Property | Detail |
|---|---|
| Architecture | MVC + REST API |
| Backend | Node.js v18+, Express.js |
| Database | MongoDB 5.0+ via Mongoose ODM |
| Frontend | Vanilla HTML5, CSS3, ES6+ JavaScript |
| Auth | JWT (30-day expiry) + bcrypt (10 salt rounds) |
| Email | Nodemailer over SMTP |
| Default Port | 3000 |

---

## 3 Functional Requirements

### Data Flow Diagram — Level 0 (Context Diagram)

```mermaid
graph LR
    U([👤 Passenger\nUser])
    A([🔑 Admin])
    S[["🚂 RAILYATRI\nSYSTEM"]]
    E([📧 Email\nService])
    DB[(MongoDB\nDatabase)]

    U -->|Register / Login\nSearch Trains\nBook / Cancel| S
    A -->|Login\nManage Trains\nView Analytics| S
    S -->|Train List\nBooking Status\nAuth Token| U
    S -->|Analytics\nAll Bookings\nCRUD Result| A
    S -->|Booking Data| DB
    DB -->|Stored Records| S
    S -->|Confirmation /\nCancellation Email| E
    E -->|Email Delivered| U
```

### Data Flow Diagram — Level 1 (Detailed)

```mermaid
graph TD
    U([User])
    A([Admin])

    P1[1.0\nAuthentication\nProcess]
    P2[2.0\nTrain Search\nProcess]
    P3[3.0\nBooking\nProcess]
    P4[4.0\nCancellation\nProcess]
    P5[5.0\nAdmin Mgmt\nProcess]

    DS1[(D1: Users)]
    DS2[(D2: Trains)]
    DS3[(D3: Bookings)]
    ES([Email Service])

    U -->|credentials| P1
    P1 -->|JWT token + role| U
    P1 <-->|read/write user| DS1

    U -->|source, dest, date| P2
    P2 -->|train list| U
    P2 <-->|query trains| DS2

    U -->|trainId + passengers + seats| P3
    P3 -->|booking confirmation| U
    P3 <-->|update seats| DS2
    P3 -->|write booking| DS3
    P3 -->|send email| ES

    U -->|bookingId| P4
    P4 -->|cancel success| U
    P4 <-->|restore seats| DS2
    P4 -->|update booking| DS3
    P4 -->|send email| ES

    A -->|train data| P5
    P5 -->|CRUD result + analytics| A
    P5 <-->|manage trains| DS2
    P5 <-->|read all bookings| DS3
```

---

### 3.1 System Features

#### 3.1.1 User Authentication & Authorization

**Priority:** High

**Description:** The system provides secure registration, login, and role-based access control. All sensitive routes are protected using JWT middleware.

**Functional Requirements:**

| ID | Requirement | Priority |
|---|---|---|
| FR-001 | System shall allow new users to register with name, email, and password | High |
| FR-002 | System shall reject registration for reserved admin emails | High |
| FR-003 | System shall hash all passwords using bcrypt (10 salt rounds) | High |
| FR-004 | System shall authenticate users via email + password and return a JWT | High |
| FR-005 | System shall auto-provision admin accounts on first login | High |
| FR-006 | JWT token shall expire after 30 days | Medium |
| FR-007 | System shall redirect users based on role after login | High |
| FR-008 | System shall allow logout by clearing localStorage | High |

**Admin Email Allow-list:**

| Email | Role Name |
|---|---|
| `admin@railyatri.com` | Global Admin |
| `daspratyusha101@gmail.com` | Pratyusha Das |
| `khushidas0119@gmail.com` | Khushi Das |
| `sessionchairparallelsession14@gmail.com` | Session Chair |
| `finaladmin@railyatri.com` | Final Admin |

---

#### 3.1.2 Train Search & Multi-Coach Booking

**Priority:** High

**Description:** Registered users can search trains and book seats through a 3-step visual flow: Coach Map → Seat Grid → Passenger Details.

**Functional Requirements:**

| ID | Requirement | Priority |
|---|---|---|
| FR-009 | System shall display all available trains as cards | High |
| FR-010 | System shall support filtering trains by source, destination, and date | High |
| FR-011 | System shall show a visual coach composition map on booking | High |
| FR-012 | System shall display dynamic pricing per coach (multiplier × base price) | High |
| FR-013 | System shall render an interactive seat grid per coach | High |
| FR-014 | System shall differentiate seat states: Available / Selected / Booked | High |
| FR-015 | System shall allow selecting seats across multiple coaches | Medium |
| FR-016 | System shall limit bookings to a maximum of 6 seats per transaction | High |
| FR-017 | System shall collect passenger name and age per seat | High |
| FR-018 | System shall validate that selected seats are not already booked | High |
| FR-019 | System shall decrement availableSeats and update bookedSeats on confirm | High |
| FR-020 | System shall send a booking confirmation email to the user | Medium |
| FR-021 | System shall allow users to cancel a confirmed booking | High |
| FR-022 | System shall restore seats on cancellation | High |
| FR-023 | System shall send a cancellation email to the user | Medium |

**Coach Configuration Table:**

| Coach | Seats | Multiplier | Berth Types |
|---|---|---|---|
| General | 100 | 1× | W, Mid, A, A, W |
| 3E | 72 | 2× | L, M, U, SL, SU |
| 3A | 72 | 2.5× | L, M, U, SL, SU |
| 2A | 72 | 3× | L, M, U, SL, SU |
| 1A | 72 | 4× | L, M, U, SL, SU |

---

#### 3.1.3 Admin Dashboard

**Priority:** High

**Description:** Authorized admin users have full control over train records and can view system-wide analytics and all booking data.

| ID | Requirement | Priority |
|---|---|---|
| FR-024 | Admin shall be able to add new trains | High |
| FR-025 | Admin shall be able to update existing trains | High |
| FR-026 | Admin shall be able to delete trains | High |
| FR-027 | Admin shall see total revenue, bookings, confirmed, and cancelled counts | High |
| FR-028 | Admin shall view all bookings across all users with passenger detail | High |
| FR-029 | Admin shall view per-train booking stats and history | Medium |

---

### 3.2 Use Cases

#### 3.2.1 Use Case Diagram

```mermaid
graph TD
    subgraph ACTORS["Actors"]
        U([👤 Passenger])
        A([🔑 Admin])
        ES([📧 Email System])
    end

    subgraph SYSTEM["Railyatri System"]
        UC1(Register Account)
        UC2(Login)
        UC3(Logout)
        UC4(Search Trains)
        UC5(View Train Details)
        UC6(Select Coach)
        UC7(Select Seats)
        UC8(Enter Passenger Details)
        UC9(Confirm Booking)
        UC10(Cancel Booking)
        UC11(View My Bookings)
        UC12(Receive Email Notification)

        UC13(Add Train)
        UC14(Update Train)
        UC15(Delete Train)
        UC16(View Analytics)
        UC17(View All Bookings)
        UC18(View Per-Train Stats)
    end

    U --> UC1
    U --> UC2
    U --> UC3
    U --> UC4
    U --> UC5
    U --> UC6
    U --> UC7
    U --> UC8
    U --> UC9
    U --> UC10
    U --> UC11
    UC9 --> UC12
    UC10 --> UC12
    UC12 --> ES

    A --> UC2
    A --> UC3
    A --> UC13
    A --> UC14
    A --> UC15
    A --> UC16
    A --> UC17
    A --> UC18
```

---

#### 3.2.2 Use Case 1 — User Booking Flow (Sequence Diagram)

```mermaid
sequenceDiagram
    actor User
    participant Browser as Browser (Frontend)
    participant API as Express API
    participant DB as MongoDB
    participant Email as Email Service

    User->>Browser: Click "Select Coaches" on train card
    Browser->>Browser: Open Booking Modal (Coach Map)
    User->>Browser: Click Coach (e.g., 3A)
    Browser->>Browser: Render Seat Grid for 3A (72 seats)
    User->>Browser: Click available seats (toggle select)
    User->>Browser: Click "Continue to Passengers"
    Browser->>Browser: Show Passenger Detail Forms
    User->>Browser: Enter name + age per seat
    User->>Browser: Click "Confirm & Pay"

    Browser->>API: POST /api/bookings\n{ trainId, passengers[] }
    API->>API: Verify JWT (authMiddleware)
    API->>DB: Find train by ID
    DB-->>API: Train document
    API->>API: Check seats not in bookedSeats[]
    API->>API: Calculate totalAmount\n(basePrice × multiplier per coach)
    API->>DB: Update train\n(availableSeats--, push bookedSeats)
    API->>DB: Create Booking document\n(status: Confirmed)
    DB-->>API: Booking saved
    API->>Email: Send confirmation email
    Email-->>User: 📧 "Booking Confirmed!"
    API-->>Browser: 201 { booking object }
    Browser-->>User: ✅ "Booking Confirmed! Check your email."
```

---

#### 3.2.3 Use Case 2 — Admin Login & Train Management (Sequence Diagram)

```mermaid
sequenceDiagram
    actor Admin
    participant Browser as Browser (Frontend)
    participant API as Express API
    participant DB as MongoDB

    Admin->>Browser: Enter admin email + password
    Browser->>API: POST /api/auth/login\n{ email, password }
    API->>API: Check if email in ADMIN_CREDENTIALS[]
    API->>DB: Find user by email
    alt First-time admin login
        DB-->>API: Not found
        API->>DB: Create admin user\n(bcrypt hash, role: admin)
    else Existing admin
        DB-->>API: User found
        API->>API: Ensure role = "admin"
    end
    API->>API: Generate JWT { id, role: admin }
    API-->>Browser: 200 { token, role: "admin" }
    Browser->>Browser: Redirect to admin.html

    Admin->>Browser: Fill "Add Train" form & submit
    Browser->>API: POST /api/trains\n{ name, number, source... }
    API->>API: protect() — verify JWT
    API->>API: admin() — check role === admin
    API->>DB: Train.create({ ...body, availableSeats: totalSeats })
    DB-->>API: Train saved
    API-->>Browser: 201 { train object }
    Browser-->>Admin: ✅ Train listed in dashboard
```

---

#### 3.2.4 Booking Cancellation — Activity Diagram

```mermaid
flowchart TD
    A([Start]) --> B[User views My Bookings]
    B --> C[Click Cancel Booking]
    C --> D{Confirm cancel?}
    D -->|No| E([End — No Change])
    D -->|Yes| F[PUT /api/bookings/:id/cancel]
    F --> G{Is user\nthe booking owner\nor admin?}
    G -->|No| H[Return 401 Unauthorized]
    H --> E
    G -->|Yes| I{Is booking\nalready Cancelled?}
    I -->|Yes| J[Return 400 Already Cancelled]
    J --> E
    I -->|No| K[Find linked Train]
    K --> L[Restore availableSeats\n+= seatsCount]
    L --> M[Remove seat IDs from\ntrain.bookedSeats]
    M --> N[Set booking.status\n= Cancelled]
    N --> O[Save booking + train to DB]
    O --> P[Send Cancellation Email]
    P --> Q{Email sent?}
    Q -->|Failed| R[Log error — continue]
    Q -->|Success| S[Email delivered to user]
    R --> T([End — Booking Cancelled])
    S --> T
```

---

#### 3.2.5 User Registration — Activity Diagram

```mermaid
flowchart TD
    A([Start]) --> B[User fills Register form\nname, email, password]
    B --> C[Submit POST /api/auth/register]
    C --> D{Is email in\nAdmin Allow-list?}
    D -->|Yes| E[Return 403\nReserved email]
    E --> Z([End])
    D -->|No| F{User already\nexists in DB?}
    F -->|Yes| G[Return 400\nUser already exists]
    G --> Z
    F -->|No| H[Hash password\nbcrypt 10 rounds]
    H --> I[Create User record\nrole = user]
    I --> J[Generate JWT token\nexpires 30 days]
    J --> K[Return 201\nuser + token]
    K --> L[Frontend stores\ntoken + user in localStorage]
    L --> M[Redirect to dashboard.html]
    M --> Z
```

---

### 3.3 Entity Relationship Diagrams

```mermaid
erDiagram
    USER {
        ObjectId _id PK
        String name
        String email UK
        String password
        String role
        Date createdAt
        Date updatedAt
    }

    TRAIN {
        ObjectId _id PK
        String name
        String number UK
        String source
        String destination
        Date departureTime
        Date arrivalTime
        Number totalSeats
        Number availableSeats
        Number basePrice
        Array bookedSeats
        Date createdAt
        Date updatedAt
    }

    BOOKING {
        ObjectId _id PK
        ObjectId user FK
        ObjectId train FK
        Number seatsCount
        Number totalAmount
        String status
        String paymentStatus
        Date createdAt
        Date updatedAt
    }

    PASSENGER {
        String name
        Number age
        String seatNumber
        Number price
    }

    USER ||--o{ BOOKING : "makes"
    TRAIN ||--o{ BOOKING : "is booked in"
    BOOKING ||--|{ PASSENGER : "contains"
```

---

### 3.4 Data Dictionary

#### 3.4.1 Entity: USER

| Field | Type | Length / Constraint | Description |
|---|---|---|---|
| `_id` | ObjectId | Auto-generated | Primary key |
| `name` | String | Required | Passenger or admin full name |
| `email` | String | Required, Unique | Used for login and email notifications |
| `password` | String | Required | Stored as bcrypt hash |
| `role` | Enum | `user` \| `admin` | Determines access level; default `"user"` |
| `createdAt` | Date | Auto | Record creation timestamp |
| `updatedAt` | Date | Auto | Record last-modified timestamp |

#### 3.4.2 Entity: TRAIN

| Field | Type | Length / Constraint | Description |
|---|---|---|---|
| `_id` | ObjectId | Auto-generated | Primary key |
| `name` | String | Required | Train display name |
| `number` | String | Required, Unique | Unique train number identifier |
| `source` | String | Required | Departure station/city |
| `destination` | String | Required | Arrival station/city |
| `departureTime` | Date | Required | Full ISO datetime of departure |
| `arrivalTime` | Date | Required | Full ISO datetime of arrival |
| `totalSeats` | Number | Required | Total capacity (default: 388) |
| `availableSeats` | Number | Required | Remaining bookable seats |
| `basePrice` | Number | Required, Default 500 | Base fare in ₹ for General class |
| `bookedSeats` | [String] | Default: [] | Array of booked seat IDs e.g. `"3A-14U"` |

#### 3.4.3 Entity: BOOKING

| Field | Type | Length / Constraint | Description |
|---|---|---|---|
| `_id` | ObjectId | Auto-generated | Primary key |
| `user` | ObjectId | FK → User | Booking owner reference |
| `train` | ObjectId | FK → Train | Booked train reference |
| `seatsCount` | Number | Required | Number of passengers in booking |
| `passengers` | [Passenger] | Default: [] | Embedded sub-document array |
| `totalAmount` | Number | Required | Total fare paid in ₹ |
| `status` | Enum | `Confirmed` \| `Cancelled` | Booking status; default `"Confirmed"` |
| `paymentStatus` | Enum | `Pending` \| `Success` \| `Failed` | Payment state; default `"Pending"` |

#### 3.4.4 Entity: PASSENGER (Embedded Sub-Document)

| Field | Type | Constraint | Description |
|---|---|---|---|
| `name` | String | Required | Passenger full name |
| `age` | Number | Required | Numeric age |
| `seatNumber` | String | Required | Seat ID format: `{Coach}-{N}{Berth}` |
| `price` | Number | Required | Per-seat fare (basePrice × multiplier) |

---

## 4 External Interface Requirements

### 4.1 User Interface

| Module | File | Description |
|---|---|---|
| Landing Page | `index.html` | Hero section, animated train, glassmorphic search bar, feature cards |
| Auth Page | `auth.html` | Tab-toggled Login and Register forms |
| User Dashboard | `dashboard.html` | Train search + card grid + 3-step booking modal |
| My Bookings | `bookings.html` | User booking history with cancel option |
| Admin Dashboard | `admin.html` | Analytics, CRUD trains, all-bookings viewer |

**Booking Modal — 3-Step UI Flow:**

```mermaid
flowchart LR
    S1["Step 1\n🚂 Coach Map\n(Engine|General|3E|3A|2A|1A)"]
    S2["Step 2\n💺 Seat Grid\n(Available / Selected / Booked)"]
    S3["Step 3\n👤 Passenger Details\n(Name + Age per seat)"]
    DONE["✅ Booking\nConfirmed"]

    S1 -->|Click coach| S2
    S2 -->|Back| S1
    S2 -->|Continue| S3
    S3 -->|Back| S2
    S3 -->|Confirm & Pay| DONE
```

### 4.2 Software Interfaces

| Interface | Technology | Purpose |
|---|---|---|
| Database | MongoDB via Mongoose | Persistent data storage |
| Email | Nodemailer (SMTP) | Booking and cancellation emails |
| Auth Tokens | JSON Web Tokens | Stateless session management |
| HTTP Client | Fetch API (browser) | Frontend ↔ Backend REST communication |

### 4.3 API Endpoints Summary

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| POST | `/api/auth/register` | None | Register new user |
| POST | `/api/auth/login` | None | Login user or admin |
| GET | `/api/trains` | None | Get all trains (filterable) |
| POST | `/api/trains` | Admin | Create new train |
| PUT | `/api/trains/:id` | Admin | Update train |
| DELETE | `/api/trains/:id` | Admin | Delete train |
| GET | `/api/trains/analytics` | Admin | System-wide analytics |
| GET | `/api/trains/:id/bookings` | Admin | Per-train bookings + stats |
| POST | `/api/bookings` | User | Create booking |
| GET | `/api/bookings` | User | Get own bookings |
| GET | `/api/bookings/all` | Admin | All bookings |
| PUT | `/api/bookings/:id/cancel` | User/Admin | Cancel booking |

### 4.4 Hardware Interfaces

No specialized hardware is required. The system runs on any standard server supporting Node.js. The frontend runs in any modern desktop browser.

---

## 5 Technical Requirements (Non-Functional)

### 5.1 Performance

| ID | Requirement |
|---|---|
| NFR-001 | API responses for standard CRUD operations shall complete within 500ms |
| NFR-002 | Train search queries shall return results within 300ms for up to 1000 trains |
| NFR-003 | Seat grid for 100 seats shall render within 200ms in the browser |
| NFR-004 | Email dispatch shall be asynchronous and shall not delay API responses |

### 5.2 Scalability

| ID | Requirement |
|---|---|
| NFR-005 | The database schema shall support horizontal sharding via MongoDB Atlas |
| NFR-006 | The stateless JWT architecture shall support horizontal scaling of the API server |
| NFR-007 | Train records shall support up to 388 seats per train |
| NFR-008 | The system shall support up to 500 concurrent users in v1.0 |

### 5.3 Security

| ID | Requirement |
|---|---|
| NFR-009 | All passwords shall be hashed using bcrypt with minimum 10 salt rounds |
| NFR-010 | All protected routes shall require a valid JWT in the Authorization header |
| NFR-011 | Admin routes shall additionally require `role === "admin"` verification |
| NFR-012 | Admin email addresses shall be maintained in a server-side allow-list only |
| NFR-013 | Sensitive credentials (MONGO_URI, JWT_SECRET, SMTP keys) shall be stored in `.env` only |
| NFR-014 | CORS shall be enabled globally via Express middleware |
| NFR-015 | Reserved admin emails shall be blocked from public registration |

### 5.4 Maintainability

| ID | Requirement |
|---|---|
| NFR-016 | The system shall follow MVC separation of concerns |
| NFR-017 | Each controller file shall handle one domain only (auth / train / booking) |
| NFR-018 | Shared frontend utilities (auth check, token management) shall reside in a single `app.js` file |
| NFR-019 | Database schema changes shall be made only in the `/models` directory |

### 5.5 Usability

| ID | Requirement |
|---|---|
| NFR-020 | Booking flow shall be completed in no more than 3 steps |
| NFR-021 | Seat states (available, selected, booked) shall be visually distinct at all times |
| NFR-022 | Error messages shall be displayed inline or via browser alert within 1 second |
| NFR-023 | The system shall provide availability count on each train card |

### 5.6 Multi-lingual Support

| ID | Requirement |
|---|---|
| NFR-024 | v1.0 shall support English language only |
| NFR-025 | All currency values shall be displayed in Indian Rupees (₹) |
| NFR-026 | Date/time formats shall follow the Indian locale (`toLocaleString()`) |

> [!NOTE]
> Multi-language support (Hindi, Tamil, etc.) is planned for a future release and is currently out of scope.

### 5.7 Auditing and Logging

| ID | Requirement |
|---|---|
| NFR-027 | All booking creation and cancellation events shall be persisted in the database with timestamps |
| NFR-028 | Email delivery failures shall be logged to the server console (`console.error`) |
| NFR-029 | Authentication failures shall return a standardized error response (HTTP 401) |
| NFR-030 | Admin actions (train CRUD) shall be accessible via the admin dashboard at all times |

### 5.8 Availability

| ID | Requirement |
|---|---|
| NFR-031 | The system shall target 99% uptime in production deployments |
| NFR-032 | MongoDB connection shall be re-attempted on failure using Mongoose's built-in retry logic |
| NFR-033 | Email service errors shall not cause system downtime — bookings shall succeed regardless |

---

## 6 Open Issues

| # | Issue | Priority | Status |
|---|---|---|---|
| 1 | **No real payment gateway** — `paymentStatus` is set to `"Success"` immediately without real payment processing | High | Open — Planned for v2.0 |
| 2 | **Admin password stored as plain-text** in source code for comparison (only bcrypt hash stored in DB) | High | Open — Security risk in production |
| 3 | **No pagination** on admin booking list — large datasets may cause slow responses | Medium | Open |
| 4 | **No waitlist mechanism** — when a train is full, users are simply blocked | Medium | Planned for v2.0 |
| 5 | **No OTP or 2FA** for admin login | Medium | Open |
| 6 | **totalSeats hard-coded to 388** in the frontend `app.js` — should be configurable | Low | Open |
| 7 | **No booking modification** — users cannot change seats after booking; must cancel and re-book | Low | Planned |
| 8 | **Multi-language support** not implemented | Low | Future |
| 9 | **No HTTPS enforcement** in current configuration | High | Required before production |
| 10 | **Email SMTP credentials** must be configured manually per deployment | Medium | Documentation needed |

---

*End of Software Requirements Specification*

**Railyatri Train Reservation System — Version 1.0 — April 5, 2026**
