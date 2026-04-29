# Food Delivery Tracking App

Recruiter-friendly full-stack food delivery tracking system with React, Node.js, Express, Socket.IO, Stripe-ready payment, demo auth, realtime order tracking, dynamic ETA, delay simulation, notifications, rider controls, receipts, and product metrics.

## Project Architecture

```text
food-delivery-tracking-app/
|-- frontend/        React + Vite dashboard
|-- backend/         Node.js + Express + Socket.IO APIs
|-- shared/          Shared constants/utilities
|-- legacy/          Old static prototype kept for reference
`-- README.md
```

## Frontend

Built with React + Vite.

```text
frontend/src/
|-- components/
|   |-- Sidebar.jsx
|   |-- Navbar.jsx
|   |-- OrderCard.jsx
|   |-- MapView.jsx
|   `-- StatusTimeline.jsx
|-- pages/
|   |-- Overview.jsx
|   |-- Login.jsx
|   |-- PlaceOrder.jsx
|   |-- Payment.jsx
|   |-- TrackOrder.jsx
|   |-- RiderPanel.jsx
|   |-- OrderHistory.jsx
|   `-- Metrics.jsx
|-- App.jsx
|-- api.js
|-- main.jsx
`-- styles.css
```

Routes:

- `/` - Overview
- `/login` - Demo user session
- `/place-order` - Create order
- `/payment` - Stripe-ready checkout
- `/track-order/:id` - Live order tracking
- `/rider` - Rider/admin panel for status and location updates
- `/history` - Order history
- `/metrics` - Product metrics

## Backend

Built with Node.js, Express, Socket.IO, Mongoose model structure, in-memory demo fallback, and Stripe-ready checkout logic.

```text
backend/
|-- controllers/
|   |-- authController.js
|   |-- orderController.js
|   `-- paymentController.js
|-- models/
|   |-- Order.js
|   `-- User.js
|-- routes/
|   |-- authRoutes.js
|   |-- orderRoutes.js
|   `-- paymentRoutes.js
|-- data/
|   |-- orderRepository.js
|   `-- store.js
|-- tests/
|   `-- controllers.test.js
|-- server.js
`-- .env.example
```

Core APIs:

- `POST /api/auth/demo-login`
- `POST /api/orders/create`
- `GET /api/orders/latest`
- `GET /api/orders/:id`
- `PUT /api/orders/update-status`
- `POST /api/orders/simulate`
- `GET /api/orders/history`
- `GET /api/orders/metrics`
- `POST /api/payment/create-session`
- `POST /api/payment/webhook`

## Features

- Dashboard-style React UI with dark sidebar and clean content cards
- Demo auth so orders can be tied to a user identity
- Order creation flow
- Stripe-ready payment page with mock fallback when no Stripe key is configured
- Payment receipt with amount paid, receipt ID, payment method, print, and download actions
- Live tracking page with map-style rider movement
- Socket.IO realtime location updates
- Rider/admin panel to update delivery status and send live location pings
- ETA, distance, confidence score, and anxiety score
- Status timeline: Order placed -> Preparing -> Out for delivery -> Delivered
- Delay prediction and fake delivery simulation
- Smart notifications
- User-scoped order history when logged in
- Product metrics dashboard
- MongoDB-ready repository layer with in-memory fallback for local demos
- API validation and consistent error responses
- Backend tests for validation, order creation, payment receipt, and status updates

## Demo Flow

1. Open `http://localhost:5173`
2. Go to Login and start a demo user session.
3. Place an order.
4. Complete mock payment.
5. Open the tracking page.
6. Open `http://localhost:5173/rider` in another tab.
7. Update status or send location from the Rider Panel.
8. Watch the customer tracking page update live.

## Screenshots To Add

Add these screenshots before sharing the project publicly:

```text
docs/screenshots/overview.png
docs/screenshots/track-order.png
docs/screenshots/rider-panel.png
```

Recommended README image block after you add screenshots:

```md
![Overview](docs/screenshots/overview.png)
![Track Order](docs/screenshots/track-order.png)
![Rider Panel](docs/screenshots/rider-panel.png)
```

## How To Run

Install dependencies:

```bash
npm install
npm install --prefix frontend
npm install --prefix backend
```

Run both apps:

```bash
npm run dev
```

Or run separately:

```bash
npm run dev --prefix backend
npm run dev --prefix frontend
```

Open:

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000/api/health`

## Tests

```bash
npm test --prefix backend
```

## Environment

Create `backend/.env` from `backend/.env.example`.

```text
PORT=5000
FRONTEND_URL=http://localhost:5173
MONGO_URI=
STRIPE_SECRET=
STRIPE_WEBHOOK_SECRET=
AUTH_SECRET=change-this-in-production
```

If `STRIPE_SECRET` is empty, the payment endpoint returns a mock success flow for local demos. If `MONGO_URI` is empty, the app uses an in-memory demo store.

## Resume Version

Food Delivery Order Tracking System (Full-Stack Web App)

- Designed and developed a real-time food delivery tracking app using React, Node.js, Express, and Socket.IO
- Implemented demo auth, order creation, Stripe-ready checkout, live rider tracking, and dynamic order status timeline
- Built a rider/admin panel for realtime status and location updates
- Built contextual notification and delay simulation logic to reduce perceived wait-time uncertainty
- Added product metrics including ETA, confidence score, anxiety score, delivery engagement, and drop-off rate
- Added receipt generation, payment summary, print/download receipt actions, and webhook-ready payment handling
- Structured the project with clean frontend/backend separation, reusable React components, controllers, routes, models, tests, and persistence-ready repositories
