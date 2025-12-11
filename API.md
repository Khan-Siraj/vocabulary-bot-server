# API Documentation

## Base URL

```
http://localhost:5000/api
```

## Authentication

Most endpoints require a JWT token in the Authorization header:

```
Authorization: Bearer <access_token>
```

## Endpoints

### Health Check

#### GET /health

Check API health status

**Response:**

```json
{
  "status": "ok",
  "timestamp": "2025-12-11T00:00:00.000Z",
  "uptime": 123.456
}
```

---

## Authentication Endpoints

### POST /auth/register

Register a new user account

**Request Body:**

```json
{
  "email": "user@example.com",
  "password": "SecurePass123",
  "username": "johndoe",
  "displayName": "John Doe" // optional
}
```

**Response:** `201 Created`

```json
{
  "message": "User registered successfully",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "username": "johndoe",
    "displayName": "John Doe",
    "createdAt": "2025-12-11T00:00:00.000Z"
  },
  "accessToken": "eyJhbGc...",
  "refreshToken": "eyJhbGc..."
}
```

---

### POST /auth/login

Login with email and password

**Request Body:**

```json
{
  "email": "user@example.com",
  "password": "SecurePass123"
}
```

**Response:** `200 OK`

```json
{
  "message": "Login successful",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "username": "johndoe",
    "displayName": "John Doe"
  },
  "accessToken": "eyJhbGc...",
  "refreshToken": "eyJhbGc..."
}
```

---

### POST /auth/logout

Logout and revoke refresh token

**Request Body:**

```json
{
  "refreshToken": "eyJhbGc..."
}
```

**Response:** `200 OK`

```json
{
  "message": "Logout successful"
}
```

---

### POST /auth/refresh

Refresh access token using refresh token

**Request Body:**

```json
{
  "refreshToken": "eyJhbGc..."
}
```

**Response:** `200 OK`

```json
{
  "accessToken": "eyJhbGc...",
  "refreshToken": "eyJhbGc..."
}
```

---

### GET /auth/me

Get current authenticated user

**Headers:**

```
Authorization: Bearer <access_token>
```

**Response:** `200 OK`

```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "username": "johndoe",
    "displayName": "John Doe",
    "avatarUrl": null,
    "learningGoal": null,
    "createdAt": "2025-12-11T00:00:00.000Z",
    "lastLogin": "2025-12-11T00:00:00.000Z"
  }
}
```

---

### POST /auth/forgot-password

Request password reset token

**Request Body:**

```json
{
  "email": "user@example.com"
}
```

**Response:** `200 OK`

```json
{
  "message": "If the email exists, a password reset link has been sent",
  "resetToken": "eyJhbGc..." // Only in development mode
}
```

---

### POST /auth/reset-password

Reset password using reset token

**Request Body:**

```json
{
  "token": "eyJhbGc...",
  "newPassword": "NewSecurePass123"
}
```

**Response:** `200 OK`

```json
{
  "message": "Password reset successful"
}
```

---

## User Profile Endpoints

All user endpoints require authentication.

### GET /users/profile

Get user profile

**Headers:**

```
Authorization: Bearer <access_token>
```

**Response:** `200 OK`

```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "username": "johndoe",
    "displayName": "John Doe",
    "avatarUrl": "https://example.com/avatar.jpg",
    "learningGoal": "Master 1000 new words",
    "createdAt": "2025-12-11T00:00:00.000Z"
  }
}
```

---

### PUT /users/profile

Update user profile

**Headers:**

```
Authorization: Bearer <access_token>
```

**Request Body:**

```json
{
  "displayName": "John Smith",
  "avatarUrl": "https://example.com/new-avatar.jpg",
  "learningGoal": "Learn 50 words per week"
}
```

**Response:** `200 OK`

```json
{
  "message": "Profile updated successfully",
  "user": {
    "id": "uuid",
    "displayName": "John Smith",
    "avatarUrl": "https://example.com/new-avatar.jpg",
    "learningGoal": "Learn 50 words per week"
  }
}
```

---

### PUT /users/password

Change password

**Headers:**

```
Authorization: Bearer <access_token>
```

**Request Body:**

```json
{
  "currentPassword": "OldPassword123",
  "newPassword": "NewSecurePass123"
}
```

**Response:** `200 OK`

```json
{
  "message": "Password changed successfully"
}
```

---

### DELETE /users/account

Delete user account

**Headers:**

```
Authorization: Bearer <access_token>
```

**Request Body:**

```json
{
  "password": "SecurePass123"
}
```

**Response:** `200 OK`

```json
{
  "message": "Account deleted successfully"
}
```

---

## Error Responses

### 400 Bad Request

```json
{
  "error": "Invalid email format",
  "errors": [
    {
      "field": "email",
      "message": "Valid email is required"
    }
  ]
}
```

### 401 Unauthorized

```json
{
  "error": "Invalid or expired token"
}
```

### 403 Forbidden

```json
{
  "error": "Account is deactivated"
}
```

### 404 Not Found

```json
{
  "error": "User not found"
}
```

### 409 Conflict

```json
{
  "error": "Email already registered"
}
```

### 429 Too Many Requests

```json
{
  "error": "Too many requests from this IP, please try again later"
}
```

### 500 Internal Server Error

```json
{
  "error": "Internal server error",
  "stack": "..." // Only in development mode
}
```

---

## Password Requirements

- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number

## Username Requirements

- 3-30 characters
- Must start with a letter
- Can contain letters, numbers, and underscores only

## Rate Limiting

- 100 requests per 15 minutes per IP address
- Applies to all `/api/*` endpoints

## Token Expiration

- **Access Token**: 15 minutes
- **Refresh Token**: 7 days
- **Password Reset Token**: 1 hour
