# Delivery App MVP - Specification Document

## 1. Project Overview

**Project Name:** DeliveryApp MVP  
**Project Type:** Cross-platform Mobile Delivery Application  
**Core Functionality:** A delivery platform connecting customers with drivers, enabling order creation, driver assignment, and real-time delivery tracking.

---

## 2. Technology Stack

### Backend
- **Runtime:** Node.js v18+
- **Framework:** Express.js
- **Database:** SQLite (for simplicity, can migrate to PostgreSQL)
- **Authentication:** JWT (JSON Web Tokens)
- **Real-time:** Socket.io for real-time updates
- **Maps:** Google Maps API (or OpenStreetMap for free tier)

### Mobile Apps
- **Framework:** React Native with Expo
- **Language:** TypeScript
- **State Management:** React Context + useReducer
- **Navigation:** React Navigation v6
- **HTTP Client:** Axios
- **Maps:** react-native-maps
- **Real-time:** Socket.io-client

### Architecture
- **Pattern:** Clean Architecture
- **API:** RESTful API with Socket.io events

---

## 3. UI/UX Specification

### Color Palette
| Color | Hex Code | Usage |
|-------|----------|-------|
| Primary | #FF6B35 | Buttons, headers, accents |
| Primary Dark | #E55A2B | Button pressed state |
| Secondary | #2E4057 | Text, icons |
| Background | #F8F9FA | App background |
| Surface | #FFFFFF | Cards, inputs |
| Success | #28A745 | Completed status, success |
| Warning | #FFC107 | Pending status |
| Error | #DC3545 | Error states, cancel |
| Text Primary | #212529 | Main text |
| Text Secondary | #6C757D | Secondary text |
| Border | #DEE2E6 | Input borders, dividers |

### Typography
- **Font Family:** System default (San Francisco on iOS, Roboto on Android)
- **Heading 1:** 28px, Bold (600)
- **Heading 2:** 24px, Semi-bold (600)
- **Heading 3:** 20px, Semi-bold (600)
- **Body:** 16px, Regular (400)
- **Body Small:** 14px, Regular (400)
- **Caption:** 12px, Regular (400)

### Spacing System (8pt Grid)
- **xs:** 4px
- **sm:** 8px
- **md:** 16px
- **lg:** 24px
- **xl:** 32px
- **xxl:** 48px

---

## 4. Feature Specification

### 4.1 Authentication Module

#### Login Screen
- Email input field
- Password input field (with show/hide toggle)
- "Login" button (Primary color)
- "Register" link for new users
- Role selection: Customer / Driver

#### Register Screen
- Email input field
- Password input field
- Confirm password input field
- Name input field
- Phone number input field
- Role selection: Customer / Driver
- "Register" button

#### User Roles
1. **Customer** - Can create orders, track deliveries
2. **Driver** - Can accept/reject orders, update delivery status

---

### 4.2 Customer App Features

#### Home Screen (Customer)
- Welcome message with user name
- "Create New Order" button (large, prominent)
- Quick stats: Active orders count, Completed orders count
- Recent orders list (last 5)

#### Create Order Screen
- Delivery address input (with autocomplete)
- "Use current location" button
- Product list section:
  - Product name input
  - Quantity input (number)
  - Price input (number)
  - "Add Product" button
- Order items list (with delete option)
- Notes textarea
- "Create Order" button

#### Order List Screen (Customer)
- Tab navigation: Active / Completed / All
- Order cards showing:
  - Order ID
  - Status badge (Pending/Accepted/In Transit/Completed/Cancelled)
  - Delivery address
  - Total price
  - Driver name (if assigned)
  - Created date/time

#### Order Detail Screen
- Order status timeline
- Delivery address
- Order items list with prices
- Total amount
- Driver information (if assigned):
  - Name
  - Phone (call button)
  - Current location (map)
- "Contact Driver" button
- "Cancel Order" button (if pending)

#### Order Tracking Screen
- Full-screen map showing:
  - Delivery location (destination)
  - Driver current location (if in transit)
  - Route path
- Order info overlay (collapsed)
- Driver info card

#### Profile Screen
- User info display (name, email, phone)
- Edit profile button
- Logout button

---

### 4.3 Driver App Features

#### Home Screen (Driver)
- Welcome message with driver name
- "Online/Offline" toggle button
- Stats: Today's deliveries, Total earnings
- "New Orders" section (available orders nearby)
- "My Active Orders" section

#### Order List Screen (Driver)
- Available Orders tab (orders waiting for driver)
- Active Orders tab (accepted orders)
- Order cards showing:
  - Pickup address
  - Delivery address
  - Estimated distance
  - Estimated earnings
  - "Accept" / "View" buttons

#### Order Detail Screen (Driver)
- Order items summary
- Customer information:
  - Name
  - Phone (call button)
  - Delivery address
- "Accept Order" button
- "Reject Order" button
- "Start Pickup" button (when accepted)
- "Complete Delivery" button (when picked up)
- "Navigate" button (open maps app)

#### Delivery Tracking Screen
- Map with:
  - Pickup location
  - Delivery location
  - Current location
- Order info
- Status update buttons
- "Contact Customer" button

#### Profile Screen (Driver)
- Driver info display
- Rating display
- Total deliveries count
- Total earnings
- Edit profile button
- Logout button

---

### 4.4 Backend API Endpoints

#### Authentication
```
POST /api/auth/register - Register new user
POST /api/auth/login - Login user
GET /api/auth/profile - Get current user profile
PUT /api/auth/profile - Update profile
```

#### Orders
```
POST /api/orders - Create new order (Customer)
GET /api/orders - Get orders (by role)
GET /api/orders/:id - Get order details
PUT /api/orders/:id - Update order (status)
DELETE /api/orders/:id - Cancel order (Customer)
GET /api/orders/available - Get available orders (Driver)
POST /api/orders/:id/accept - Accept order (Driver)
POST /api/orders/:id/reject - Reject order (Driver)
POST /api/orders/:id/start-pickup - Start pickup (Driver)
POST /api/orders/:id/complete - Complete delivery (Driver)
```

#### Location
```
PUT /api/driver/location - Update driver location
GET /api/driver/:id/location - Get driver location
```

---

### 4.5 Real-time Events (Socket.io)

#### Events from Server to Client
- `order:new` - New order available (Driver)
- `order:accepted` - Order accepted by driver (Customer)
- `order:status` - Order status updated
- `driver:location` - Driver location update (Customer)
- `notification` - General notification

#### Events from Client to Server
- `driver:update-location` - Driver sends location
- `order:join` - Join order room
- `order:leave` - Leave order room

---

## 5. Database Schema

### Users Table
```sql
id: INTEGER PRIMARY KEY
email: TEXT UNIQUE NOT NULL
password: TEXT NOT NULL
name: TEXT NOT NULL
phone: TEXT
role: TEXT NOT NULL (customer/driver)
is_online: BOOLEAN DEFAULT false
rating: REAL DEFAULT 5.0
created_at: DATETIME
updated_at: DATETIME
```

### Orders Table
```sql
id: INTEGER PRIMARY KEY
customer_id: INTEGER REFERENCES users(id)
driver_id: INTEGER REFERENCES users(id)
delivery_address: TEXT NOT NULL
delivery_lat: REAL
delivery_lng: REAL
notes: TEXT
status: TEXT NOT NULL (pending/accepted/picked_up/in_transit/completed/cancelled)
total_amount: REAL NOT NULL
created_at: DATETIME
updated_at: DATETIME
```

### Order Items Table
```sql
id: INTEGER PRIMARY KEY
order_id: INTEGER REFERENCES orders(id)
product_name: TEXT NOT NULL
quantity: INTEGER NOT NULL
price: REAL NOT NULL
```

### Driver Locations Table
```sql
id: INTEGER PRIMARY KEY
driver_id: INTEGER UNIQUE REFERENCES users(id)
latitude: REAL NOT NULL
longitude: REAL NOT NULL
updated_at: DATETIME
```

---

## 6. Order Status Flow

```
[PENDING] → [ACCEPTED] → [PICKED_UP] → [IN_TRANSIT] → [COMPLETED]
                ↓
           [CANCELLED]
```

### Status Descriptions
- **pending**: Order created, waiting for driver
- **accepted**: Driver accepted the order
- **picked_up**: Driver picked up the goods
- **in_transit**: Driver is on the way to delivery
- **completed**: Order delivered successfully
- **cancelled**: Order cancelled

---

## 7. Project Structure

```
delivery-app/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── socket/
│   │   └── index.js
│   ├── package.json
│   └── .env
├── customer-app/
│   ├── src/
│   │   ├── components/
│   │   ├── screens/
│   │   ├── services/
│   │   ├── context/
│   │   ├── navigation/
│   │   └── types/
│   ├── App.tsx
│   └── package.json
├── driver-app/
│   ├── src/
│   │   ├── components/
│   │   ├── screens/
│   │   ├── services/
│   │   ├── context/
│   │   ├── navigation/
│   │   └── types/
│   ├── App.tsx
│   └── package.json
└── SPEC.md
```

---

## 8. MVP Scope (Phase 1)

### Must Have (MVP)
- User authentication (login/register)
- Create order with items (Customer)
- View and accept orders (Driver)
- Order status management
- Order list and details view
- Basic map view for tracking
- Real-time status updates via polling (simpler than socket)

### Not in MVP (Future)
- Push notifications (FCM)
- Payment integration
- In-app messaging
- Driver tips/rewards system
- Order history analytics
- Multi-language support
- Driver friend sharing feature

---

## 9. Acceptance Criteria

1. ✓ Users can register as Customer or Driver
2. ✓ Users can login and see role-appropriate dashboard
3. ✓ Customers can create orders with multiple items
4. ✓ Customers can see list of their orders
5. ✓ Customers can track order status
6. ✓ Drivers can see available orders
7. ✓ Drivers can accept/reject orders
8. ✓ Drivers can update order status
9. ✓ Order status changes reflect in real-time
10. ✓ App works on both Android and iOS
