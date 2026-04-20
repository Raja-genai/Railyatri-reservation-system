# Railyatri SRS — PlantUML Diagram Code

All 9 diagrams from the SRS converted to PlantUML.
Run them on: https://www.plantuml.com/plantuml/uml or use the VS Code extension **PlantUML** (jebbs.plantuml).

---

## Diagram 1 — System Architecture Diagram

> Section: 2 System Description

```plantuml
@startuml System_Architecture

skinparam backgroundColor #FAFAFA
skinparam defaultFontName Arial
skinparam component {
    BackgroundColor #D6EAF8
    BorderColor #2980B9
}

package "Client Layer (Browser)" as CLIENT {
    [index.html\nLanding Page] as A
    [auth.html\nLogin / Register] as B
    [dashboard.html\nTrain Search & Booking] as C
    [bookings.html\nMy Bookings] as D
    [admin.html\nAdmin Dashboard] as E
    [app.js + train.js\nFrontend Logic] as F
}

package "Server Layer (Node.js + Express)" as SERVER {
    [server.js\nEntry Point] as G
    [routes/auth.js] as H
    [routes/trains.js] as I
    [routes/bookings.js] as J
    [authMiddleware.js\nJWT + Admin Guard] as K
    [authController.js] as L
    [trainController.js] as M
    [bookingController.js] as N
    [emailService.js\nNodemailer] as O
}

database "Database Layer (MongoDB)" as DB {
    [users\ncollection] as P
    [trains\ncollection] as Q
    [bookings\ncollection] as R
}

CLIENT --> G : HTTP REST fetch API
G --> H
H --> K
K --> L
G --> I
I --> K
K --> M
G --> J
J --> K
K --> N
N --> O
L --> P
M --> Q
N --> P
N --> Q
N --> R

@enduml
```

---

## Diagram 2 — Data Flow Diagram Level 0 (Context Diagram)

> Section: 3 Functional Requirements

```plantuml
@startuml DFD_Level0

skinparam backgroundColor #FAFAFA
skinparam defaultFontName Arial
skinparam actor {
    BackgroundColor #FCF3CF
    BorderColor #D4AC0D
}
skinparam rectangle {
    BackgroundColor #D5F5E3
    BorderColor #1E8449
}
skinparam database {
    BackgroundColor #FADBD8
    BorderColor #C0392B
}

actor "Passenger\nUser" as U
actor "Admin" as A
rectangle "RAILYATRI\nSYSTEM" as S
actor "Email\nService" as E
database "MongoDB\nDatabase" as DB

U --> S : Register / Login\nSearch Trains\nBook / Cancel
A --> S : Login\nManage Trains\nView Analytics
S --> U : Train List\nBooking Status\nAuth Token
S --> A : Analytics\nAll Bookings\nCRUD Result
S --> DB : Booking Data
DB --> S : Stored Records
S --> E : Confirmation /\nCancellation Email
E --> U : Email Delivered

@enduml
```

---

## Diagram 3 — Data Flow Diagram Level 1 (Detailed)

> Section: 3 Functional Requirements

```plantuml
@startuml DFD_Level1

skinparam backgroundColor #FAFAFA
skinparam defaultFontName Arial
skinparam rectangle {
    BackgroundColor #D6EAF8
    BorderColor #2471A3
}
skinparam database {
    BackgroundColor #FADBD8
    BorderColor #C0392B
}
skinparam actor {
    BackgroundColor #FCF3CF
    BorderColor #D4AC0D
}

actor "User" as U
actor "Admin" as A

rectangle "1.0\nAuthentication\nProcess" as P1
rectangle "2.0\nTrain Search\nProcess" as P2
rectangle "3.0\nBooking\nProcess" as P3
rectangle "4.0\nCancellation\nProcess" as P4
rectangle "5.0\nAdmin Mgmt\nProcess" as P5

database "D1: Users" as DS1
database "D2: Trains" as DS2
database "D3: Bookings" as DS3
agent "Email Service" as ES

U --> P1 : credentials
P1 --> U : JWT token + role
P1 <--> DS1 : read/write user

U --> P2 : source, dest, date
P2 --> U : train list
P2 <--> DS2 : query trains

U --> P3 : trainId + passengers + seats
P3 --> U : booking confirmation
P3 <--> DS2 : update seats
P3 --> DS3 : write booking
P3 --> ES : send email

U --> P4 : bookingId
P4 --> U : cancel success
P4 <--> DS2 : restore seats
P4 --> DS3 : update booking
P4 --> ES : send email

A --> P5 : train data
P5 --> A : CRUD result + analytics
P5 <--> DS2 : manage trains
P5 <--> DS3 : read all bookings

@enduml
```

---

## Diagram 4 — Use Case Diagram

> Section: 3.2.1

```plantuml
@startuml Use_Case_Diagram

skinparam backgroundColor #FAFAFA
skinparam defaultFontName Arial
left to right direction

actor "Passenger" as U
actor "Admin" as A
actor "Email System" as ES

rectangle "Railyatri System" {
    usecase "Register Account"         as UC1
    usecase "Login"                    as UC2
    usecase "Logout"                   as UC3
    usecase "Search Trains"            as UC4
    usecase "View Train Details"       as UC5
    usecase "Select Coach"             as UC6
    usecase "Select Seats"             as UC7
    usecase "Enter Passenger Details"  as UC8
    usecase "Confirm Booking"          as UC9
    usecase "Cancel Booking"           as UC10
    usecase "View My Bookings"         as UC11
    usecase "Receive Email Notification" as UC12

    usecase "Add Train"                as UC13
    usecase "Update Train"             as UC14
    usecase "Delete Train"             as UC15
    usecase "View Analytics"           as UC16
    usecase "View All Bookings"        as UC17
    usecase "View Per-Train Stats"     as UC18
}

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

@enduml
```

---

## Diagram 5 — User Booking Flow (Sequence Diagram)

> Section: 3.2.2

```plantuml
@startuml Sequence_User_Booking

skinparam backgroundColor #FAFAFA
skinparam defaultFontName Arial
skinparam sequenceArrowThickness 2
skinparam roundcorner 10
skinparam sequenceParticipant underline

actor User
participant "Browser\n(Frontend)" as Browser
participant "Express API" as API
participant "MongoDB" as DB
participant "Email Service" as Email

User -> Browser : Click "Select Coaches" on train card
Browser -> Browser : Open Booking Modal (Coach Map)
User -> Browser : Click Coach (e.g., 3A)
Browser -> Browser : Render Seat Grid for 3A (72 seats)
User -> Browser : Click available seats (toggle select)
User -> Browser : Click "Continue to Passengers"
Browser -> Browser : Show Passenger Detail Forms
User -> Browser : Enter name + age per seat
User -> Browser : Click "Confirm & Pay"

Browser -> API : POST /api/bookings\n{ trainId, passengers[] }
API -> API : Verify JWT (authMiddleware)
API -> DB : Find train by ID
DB --> API : Train document
API -> API : Check seats not in bookedSeats[]
API -> API : Calculate totalAmount\n(basePrice × multiplier per coach)
API -> DB : Update train\n(availableSeats--, push bookedSeats)
API -> DB : Create Booking document\n(status: Confirmed)
DB --> API : Booking saved
API -> Email : Send confirmation email
Email --> User : "Booking Confirmed!"
API --> Browser : 201 { booking object }
Browser --> User : "Booking Confirmed! Check your email."

@enduml
```

---

## Diagram 6 — Admin Login & Train Management (Sequence Diagram)

> Section: 3.2.3

```plantuml
@startuml Sequence_Admin_Login

skinparam backgroundColor #FAFAFA
skinparam defaultFontName Arial
skinparam sequenceArrowThickness 2
skinparam roundcorner 10

actor Admin
participant "Browser\n(Frontend)" as Browser
participant "Express API" as API
participant "MongoDB" as DB

Admin -> Browser : Enter admin email + password
Browser -> API : POST /api/auth/login\n{ email, password }
API -> API : Check if email in ADMIN_CREDENTIALS[]
API -> DB : Find user by email

alt First-time admin login
    DB --> API : Not found
    API -> DB : Create admin user\n(bcrypt hash, role: admin)
else Existing admin
    DB --> API : User found
    API -> API : Ensure role = "admin"
end

API -> API : Generate JWT { id, role: admin }
API --> Browser : 200 { token, role: "admin" }
Browser -> Browser : Redirect to admin.html

Admin -> Browser : Fill "Add Train" form & submit
Browser -> API : POST /api/trains\n{ name, number, source... }
API -> API : protect() — verify JWT
API -> API : admin() — check role === admin
API -> DB : Train.create({ ...body, availableSeats: totalSeats })
DB --> API : Train saved
API --> Browser : 201 { train object }
Browser --> Admin : Train listed in dashboard

@enduml
```

---

## Diagram 7 — Booking Cancellation (Activity Diagram)

> Section: 3.2.4

```plantuml
@startuml Activity_Cancellation

skinparam backgroundColor #FAFAFA
skinparam defaultFontName Arial
skinparam ActivityBackgroundColor #D6EAF8
skinparam ActivityBorderColor #2471A3
skinparam ActivityDiamondBackgroundColor #FCF3CF
skinparam ActivityDiamondBorderColor #D4AC0D

start

:User views My Bookings;
:Click Cancel Booking;

if (Confirm cancel?) then (No)
    stop
else (Yes)
    :PUT /api/bookings/:id/cancel;
    if (Is user the booking owner or admin?) then (No)
        :Return 401 Unauthorized;
        stop
    else (Yes)
        if (Is booking already Cancelled?) then (Yes)
            :Return 400 Already Cancelled;
            stop
        else (No)
            :Find linked Train;
            :Restore availableSeats\n+= seatsCount;
            :Remove seat IDs from\ntrain.bookedSeats;
            :Set booking.status\n= Cancelled;
            :Save booking + train to DB;
            :Send Cancellation Email;
            if (Email sent?) then (Failed)
                :Log error — continue;
            else (Success)
                :Email delivered to user;
            endif
        endif
    endif
endif

stop

@enduml
```

---

## Diagram 8 — User Registration (Activity Diagram)

> Section: 3.2.5

```plantuml
@startuml Activity_Registration

skinparam backgroundColor #FAFAFA
skinparam defaultFontName Arial
skinparam ActivityBackgroundColor #D5F5E3
skinparam ActivityBorderColor #1E8449
skinparam ActivityDiamondBackgroundColor #FCF3CF
skinparam ActivityDiamondBorderColor #D4AC0D

start

:User fills Register form\n(name, email, password);
:Submit POST /api/auth/register;

if (Is email in Admin Allow-list?) then (Yes)
    :Return 403\nReserved email;
    stop
else (No)
    if (User already exists in DB?) then (Yes)
        :Return 400\nUser already exists;
        stop
    else (No)
        :Hash password\n(bcrypt 10 rounds);
        :Create User record\n(role = user);
        :Generate JWT token\n(expires 30 days);
        :Return 201\nuser + token;
        :Frontend stores\ntoken + user in localStorage;
        :Redirect to dashboard.html;
    endif
endif

stop

@enduml
```

---

## Diagram 9 — Entity Relationship Diagram

> Section: 3.3

```plantuml
@startuml ER_Diagram

skinparam backgroundColor #FAFAFA
skinparam defaultFontName Arial
skinparam class {
    BackgroundColor #D6EAF8
    BorderColor #2471A3
    HeaderBackgroundColor #2471A3
    HeaderFontColor #FFFFFF
}

entity "USER" as USER {
    * _id : ObjectId <<PK>>
    --
    * name : String
    * email : String <<UK>>
    * password : String
    * role : Enum (user | admin)
    createdAt : Date
    updatedAt : Date
}

entity "TRAIN" as TRAIN {
    * _id : ObjectId <<PK>>
    --
    * name : String
    * number : String <<UK>>
    * source : String
    * destination : String
    * departureTime : Date
    * arrivalTime : Date
    * totalSeats : Number
    * availableSeats : Number
    * basePrice : Number
    bookedSeats : Array[String]
    createdAt : Date
    updatedAt : Date
}

entity "BOOKING" as BOOKING {
    * _id : ObjectId <<PK>>
    --
    * user : ObjectId <<FK>>
    * train : ObjectId <<FK>>
    * seatsCount : Number
    * totalAmount : Number
    * status : Enum (Confirmed | Cancelled)
    paymentStatus : Enum (Pending | Success | Failed)
    createdAt : Date
    updatedAt : Date
}

entity "PASSENGER" as PASSENGER {
    * name : String
    * age : Number
    * seatNumber : String
    * price : Number
}

USER ||--o{ BOOKING : "makes"
TRAIN ||--o{ BOOKING : "is booked in"
BOOKING ||--|{ PASSENGER : "contains"

@enduml
```

---

## Diagram 10 — Booking Modal UI Flow (Flowchart)

> Section: 4.1 User Interface

```plantuml
@startuml UI_Booking_Flow

skinparam backgroundColor #FAFAFA
skinparam defaultFontName Arial
skinparam rectangle {
    BackgroundColor #D6EAF8
    BorderColor #2471A3
    RoundCorner 15
}

rectangle "Step 1\nCoach Map\n(Engine | General | 3E | 3A | 2A | 1A)" as S1
rectangle "Step 2\nSeat Grid\n(Available / Selected / Booked)" as S2
rectangle "Step 3\nPassenger Details\n(Name + Age per seat)" as S3
rectangle "Booking\nConfirmed" as DONE

S1 --> S2 : Click coach
S2 --> S1 : Back
S2 --> S3 : Continue
S3 --> S2 : Back
S3 --> DONE : Confirm & Pay

@enduml
```

---

## How to Run These Diagrams

### Option 1 — Online (Easiest)
1. Go to **https://www.plantuml.com/plantuml/uml**
2. Paste any `@startuml ... @enduml` block
3. Click **Submit** → diagram renders instantly

### Option 2 — VS Code Extension
1. Install extension: **PlantUML** by `jebbs` (ID: `jebbs.plantuml`)
2. Also install Java: https://www.java.com/en/download/
3. Open a `.puml` file with the code above
4. Press `Alt+D` to preview

### Option 3 — IntelliJ / WebStorm
- Go to **Preferences → Plugins → PlantUML integration**
- Install and restart; paste into any `.puml` file

### Option 4 — Export to PNG/SVG
Using PlantUML CLI:
```bash
java -jar plantuml.jar yourfile.puml
```
Downloads: https://plantuml.com/download
