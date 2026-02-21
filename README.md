# Virtual Event Management Platform - Backend

A comprehensive Node.js backend system for managing virtual events, user registration, and participant management with secure authentication.

## Features

- **User Authentication**: Secure registration and login using bcryptjs for password hashing
- **JWT-based Sessions**: Token-based authentication for secure API access
- **Event Management**: Full CRUD operations for creating, updating, and deleting events
- **Participant Management**: Register and manage event participants
- **Email Notifications**: Automated email confirmations for registrations
- **In-Memory Data Storage**: Fast, efficient data management using in-memory structures
- **RESTful API**: Well-designed endpoints following REST conventions
- **Role-Based Access Control**: Distinguish between organizers and attendees

## Project Structure

```
virtual-event-management/
├── src/
│   ├── controllers/
│   │   ├── authController.js          # User authentication logic
│   │   ├── eventController.js         # Event management logic
│   │   └── registrationController.js  # Event registration logic
│   ├── routes/
│   │   ├── authRoutes.js              # Authentication endpoints
│   │   ├── eventRoutes.js             # Event management endpoints
│   │   └── registrationRoutes.js      # Registration endpoints
│   ├── middlewares/
│   │   └── auth.js                    # Authentication and authorization
│   ├── models/
│   │   └── database.js                # In-memory database
│   ├── utils/
│   │   ├── jwt.js                     # JWT utilities
│   │   └── emailService.js            # Email notification service
│   ├── app.js                         # Express application setup
│   └── index.js                       # Server entry point
├── tests/
│   ├── setup.js                       # Test utilities
│   ├── auth.test.js                   # Authentication tests
│   ├── events.test.js                 # Event management tests
│   └── registration.test.js           # Registration tests
├── .env                               # Environment variables
├── package.json                       # Project dependencies
└── README.md                          # This file
```

## Prerequisites

- Node.js (v14.0.0 or higher)
- npm (v6.0.0 or higher)

## Installation

1. Clone the repository:

```bash
git clone https://github.com/venkateshkongari41/VirtualEventManagement.git
cd VirtualEventManagement
```

2. Install dependencies:

```bash
npm install
```

3. Configure environment variables:
   Create a `.env` file in the root directory:

```
PORT=3000
NODE_ENV=development
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRATION=7d
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_SERVICE=gmail
```

## Running the Application

### Development Mode (with hot reload)

```bash
npm run dev
```

### Production Mode

```bash
npm start
```

The API will be available at `http://localhost:3000`

## Testing

Run all tests with coverage:

```bash
npm run test
```

Test files include:

- **auth.test.js**: User registration, login, and profile retrieval
- **events.test.js**: Event creation, retrieval, update, and deletion
- **registration.test.js**: Event registration and participant management

## API Endpoints

### Authentication Endpoints

#### Register User

```http
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securePassword123",
  "firstName": "John",
  "lastName": "Doe",
  "role": "attendee"
}
```

**Response (201 Created):**

```json
{
  "message": "User registered successfully",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": "attendee"
  },
  "token": "jwt_token"
}
```

#### Login

```http
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "securePassword123"
}
```

**Response (200 OK):**

```json
{
  "message": "Login successful",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": "attendee"
  },
  "token": "jwt_token"
}
```

#### Get Profile

```http
GET /auth/profile
Authorization: Bearer {token}
```

**Response (200 OK):**

```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": "attendee",
    "createdAt": "2024-01-15T10:00:00Z"
  }
}
```

### Event Management Endpoints

#### Create Event (Organizer Only)

```http
POST /events
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Tech Conference 2024",
  "description": "Annual technology conference",
  "date": "2024-06-15",
  "time": "09:00",
  "location": "New York",
  "maxParticipants": 500
}
```

**Response (201 Created):**

```json
{
  "message": "Event created successfully",
  "event": {
    "id": "uuid",
    "name": "Tech Conference 2024",
    "description": "Annual technology conference",
    "date": "2024-06-15",
    "time": "09:00",
    "location": "New York",
    "maxParticipants": 500,
    "organizerId": "uuid",
    "participants": [],
    "createdAt": "2024-01-15T10:00:00Z",
    "updatedAt": "2024-01-15T10:00:00Z"
  }
}
```

#### Get All Events

```http
GET /events
```

**Response (200 OK):**

```json
{
  "message": "Events retrieved successfully",
  "total": 5,
  "events": [...]
}
```

#### Get Event by ID

```http
GET /events/:id
```

**Response (200 OK):**

```json
{
  "message": "Event retrieved successfully",
  "event": {...}
}
```

#### Update Event (Organizer Only)

```http
PUT /events/:id
Authorization: Bearer {token}
Content-Type: application/json

{
  "name": "Updated Event Name",
  "description": "Updated description",
  "date": "2024-07-15",
  "time": "10:00"
}
```

**Response (200 OK):**

```json
{
  "message": "Event updated successfully",
  "event": {...}
}
```

#### Delete Event (Organizer Only)

```http
DELETE /events/:id
Authorization: Bearer {token}
```

**Response (200 OK):**

```json
{
  "message": "Event deleted successfully"
}
```

#### Get My Events

```http
GET /events/user/my-events
Authorization: Bearer {token}
```

**Response (200 OK):**

```json
{
  "message": "Your events retrieved successfully",
  "total": 2,
  "events": [...]
}
```

### Event Registration Endpoints

#### Register for Event

```http
POST /events/:id/register
Authorization: Bearer {token}
```

**Response (201 Created):**

```json
{
  "message": "Successfully registered for the event",
  "registration": {
    "id": "uuid",
    "userId": "uuid",
    "eventId": "uuid",
    "registeredAt": "2024-01-15T10:00:00Z",
    "status": "confirmed"
  }
}
```

#### Unregister from Event

```http
DELETE /events/:id/register
Authorization: Bearer {token}
```

**Response (200 OK):**

```json
{
  "message": "Successfully unregistered from the event"
}
```

#### Get My Registrations

```http
GET /events/my-registrations
Authorization: Bearer {token}
```

**Response (200 OK):**

```json
{
  "message": "Your registrations retrieved successfully",
  "total": 3,
  "registrations": [...]
}
```

#### Get Event Participants (Organizer Only)

```http
GET /events/:id/participants
Authorization: Bearer {token}
```

**Response (200 OK):**

```json
{
  "message": "Event participants retrieved successfully",
  "total": 25,
  "participants": [
    {
      "id": "uuid",
      "email": "participant@example.com",
      "firstName": "John",
      "lastName": "Doe"
    }
  ]
}
```

### Health Check

```http
GET /health
```

**Response (200 OK):**

```json
{
  "status": "OK",
  "message": "Virtual Event Management API is running"
}
```

## Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the `Authorization` header:

```
Authorization: Bearer {token}
```

## Data Models

### User

- `id`: UUID (unique identifier)
- `email`: String (unique)
- `password`: String (hashed with bcrypt)
- `firstName`: String
- `lastName`: String
- `role`: String (organizer or attendee)
- `createdAt`: Date

### Event

- `id`: UUID (unique identifier)
- `name`: String
- `description`: String
- `date`: Date string (YYYY-MM-DD)
- `time`: Time string (HH:MM)
- `location`: String
- `maxParticipants`: Number
- `organizerId`: UUID (reference to user)
- `participants`: Array of user IDs
- `createdAt`: Date
- `updatedAt`: Date

### Registration

- `id`: UUID (unique identifier)
- `userId`: UUID (reference to user)
- `eventId`: UUID (reference to event)
- `registeredAt`: Date
- `status`: String (confirmed, cancelled, etc.)

## Error Handling

The API returns appropriate HTTP status codes:

- **200 OK**: Successful GET, PUT requests
- **201 Created**: Successful POST requests
- **400 Bad Request**: Invalid request data
- **401 Unauthorized**: Missing or invalid authentication token
- **403 Forbidden**: Insufficient permissions
- **404 Not Found**: Resource not found
- **500 Internal Server Error**: Server error

## Email Notifications

The system sends email notifications for:

- User registration confirmation
- Event registration confirmation

Configure your email service in the `.env` file. Currently supports Gmail and other nodemailer-compatible services.

## Security Features

- **Password Hashing**: bcryptjs with salt rounds of 10
- **JWT Tokens**: Secure token-based authentication with configurable expiration
- **CORS**: Cross-origin resource sharing support
- **Input Validation**: Request validation for all endpoints
- **Authorization**: Role-based access control for protected endpoints

## Development

### Project Setup

The project uses:

- **Express.js**: Web framework
- **bcryptjs**: Password hashing
- **jsonwebtoken**: JWT authentication
- **nodemailer**: Email notifications
- **jest & supertest**: Testing framework

### Adding New Features

1. Create new controller in `src/controllers/`
2. Add routes in `src/routes/`
3. Add tests in `tests/`
4. Update this README with new endpoints

## Deployment

To deploy to production:

1. Update environment variables in `.env`
2. Set `NODE_ENV=production`
3. Use a process manager like PM2:

```bash
npm install -g pm2
pm2 start src/index.js --name "virtual-event-api"
```

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## License

This project is licensed under the ISC License.

## Support

For support, email: support@virtualeventmanagement.com

## Future Enhancements

- [ ] Database integration (MongoDB, PostgreSQL)
- [ ] WebSocket support for real-time updates
- [ ] Email reminders before events
- [ ] Analytics dashboard
- [ ] Event categories and filtering
- [ ] Advanced search functionality
- [ ] User ratings and reviews
- [ ] Payment integration
- [ ] Attendee feedback forms

---

**Repository**: [https://github.com/venkateshkongari41/VirtualEventManagement](https://github.com/venkateshkongari41/VirtualEventManagement)

**Last Updated**: February 22, 2026
