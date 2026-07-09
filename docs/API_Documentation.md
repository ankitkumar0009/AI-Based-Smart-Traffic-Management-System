# API Documentation

Base URL: `http://localhost:5000/api`

## Authentication (`/api/auth`)

### POST `/register`
Registers a new user.
- **Body:** `{ "name": "...", "email": "...", "password": "...", "role": "User" }`
- **Response:** `201 Created` - Token returned.

### POST `/login`
Authenticates a user.
- **Body:** `{ "email": "...", "password": "..." }`
- **Response:** `200 OK` - Returns user object and JWT token.

---

## Vehicles (`/api/vehicles`)
*Requires Bearer Token*

### GET `/`
Returns all registered vehicles.

### POST `/`
Registers a new vehicle. (Requires Admin/Police role).
- **Body:** `{ "user_id": 1, "license_plate": "XYZ-123", "type": "SUV", "registration_date": "2023-01-01" }`

---

## Traffic & Signals (`/api/traffic`)
*Requires Bearer Token*

### GET `/`
Returns real-time traffic status across the network using the `View_Current_Traffic` SQL View.

### POST `/`
Logs traffic density for a specific signal.
- **Body:** `{ "signal_id": 1, "density_level": "High" }`

### PUT `/signals/:id`
Updates the status of a specific traffic signal.
- **Body:** `{ "status": "Green" }`

---

## Analytics & Reports (`/api/analytics`)
*Requires Bearer Token*

### GET `/`
Returns aggregate data for the command center dashboard (total vehicles, active signals, accidents today, and predicted AI traffic density).
