# ICE VAULT – Cold Storage Booking API

<<<<<<< HEAD
REST API for **Ice Vault**, a marketplace that lets farmers and fresh-produce traders find, book and manage
cold storage from verified cold-room operators. Built from the *Group 18 user-flow diagrams* and the
*Ice Vault product strategy*. Node.js (ESM) · Express · MongoDB · JWT.
=======
ICE VAULT is a cold storage booking and management platform connecting farmers and fresh-produce traders with cold storage facilities. Users can discover facilities, check availability and pricing, reserve storage space, and track produce while it is stored.
This repository contains the backend API, authentication, business logic and database operations.
>>>>>>> origin/develop

# Key Features

- User registration, email OTP verification and JWT authentication.
- Role-based access for farmers, traders, operators and attendants.
- Cold storage facility management and discovery.
- Booking and storage management, including check-in and checkout.
- Storage fee calculation and payment records.
- Email communication and notifications.

# Technology Stack

- Node.js and Express.js
- MongoDB and Mongoose
- JavaScript (ES Modules)
- JSON Web Token (JWT) and bcryptjs
- Nodemailer
- Joi, CORS, express-rate-limit, Morgan and Multer

# Quick Start/Prerequisites

- Install Node.js and Git. You also need access to the project's MongoDB database.
1. Clone the repository
`git clone <https://github.com/raynieeworks-star/coldroom_backend.git>`
2. Navigate into the project
`cd ice-vault-backend`
3. Install dependencies
`npm install`
4. Configure environment variables 
- Create a `.env` file in the project root. Use `.env.example` as a guide.
```bash
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=7d
CLIENT_URL=`http://localhost:3000`

EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your_email_address
EMAIL_PASS=your_email_app_password
EMAIL_FROM=ICE VAULT <your_email_address>
```
Replace the placeholders with your development credentials. Never commit `.env` or share its secrets.
5. Run the development server
`npm run dev`
If port 5000 is configured, the API will be available at `http://localhost:5000.`

# Project Structure
```bash
src/
├── config/       # Application and database configuration
├── controllers/ # Handle HTTP requests and responses
├── middleware/  # Authentication, authorization and validation
├── models/      # Mongoose database models
├── routes/      # API endpoint definitions
├── services/    # Application business logic
└── server.js    # Server entry point
```

# API Modules

| Module | Base route | Purpose
|---|---|---|
| Authentication | `/api/auth` | Registration, OTP verification and login |
| Facilities | `/api/facilities` | Facility information and discovery |
| Bookings | `/api/bookings` | Storage reservations |
| Storage | `/api/storage` | Produce check-in, records and checkout |
| Payments | `/api/payments` | Payment records and history |
| Notifications | `/api/notifications` | User notifications |
Protected endpoints require authentication, and access is controlled by user roles.

# Main Workflow

- A user registers, verifies their email with an OTP and logs in.
- A farmer or trader finds a facility and requests storage for a produce type, quantity and date range.
- An operator reviews the booking.
- An attendant records produce check-in and condition.
- The user tracks stored produce and requests checkout.
- An attendant confirms checkout, and the final fee and payment are recorded.

# Development Workflow

- Create a feature branch from the team's development branch:
```bash
git checkout develop
git pull origin develop
git checkout -b feature/your-feature
```
- After making and testing changes:
```bash
git add .
git commit -m "Describe your changes"
git push origin feature/your-feature
```
- Submit a pull request for review. Do not commit `.env`, credentials or temporary test files.

# Testing

Use Postman or another API client to test endpoints, including successful requests, invalid inputs, authentication, role permissions and error responses.

# Current Scope
The current implementation focuses on four roles: Farmer, Trader, Operator and Attendant. Account verification uses email OTP. Payment methods planned for the current scope include cash, bank transfer and simulated test-mode payments; a paid gateway is not required.
