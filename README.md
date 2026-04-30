# 📬 Saraha App — Anonymous Messaging API

A RESTful backend API for an anonymous messaging application, built with **Node.js**, **Express**, and **MongoDB**. Users can send anonymous messages to each other, manage their profiles, and admins can manage users.

---

## 🛠 Tech Stack

- **Runtime:** Node.js
- **Framework:** Express.js v5
- **Database:** MongoDB + Mongoose
- **Authentication:** JWT (JSON Web Tokens)
- **Password Hashing:** bcrypt
- **Phone Encryption:** CryptoJS (AES)
- **Validation:** Joi
- **Environment Variables:** dotenv

---

## 📁 Project Structure

```
saraha_app/
├── index.js                        # App entry point
├── .env                            # Environment variables
├── package.json
└── src/
    ├── DB/
    │   ├── Connection.js           # MongoDB connection
    │   └── Models/
    │       ├── user.model.js       # User schema
    │       └── message.model.js    # Message schema
    ├── middlewares/
    │   ├── auth.middle.js          # Authentication & authorization
    │   └── validation.middle.js    # Joi validation middleware
    └── Modules/
        ├── auth/
        │   ├── auth.controller.js
        │   ├── auth.router.js
        │   └── auth.validation.js
        ├── user/
        │   ├── user.controller.js
        │   ├── user.router.js
        │   └── user.validation.js
        └── Message/
            ├── message.controller.js
            ├── message.router.js
            └── message.validation.js
```

---

## ⚙️ Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/heba-hossam/saraha_app.git
cd saraha_app
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

Create a `.env` file in the root directory:

```env
PORT=7000
SALT_ROUNDS=10
PHONE_SECRET_KEY="your_phone_secret_key"
USER_TOKEN="your_user_jwt_secret"
Admin_Token="your_admin_jwt_secret"
DB_CONNECTION="your_mongodb_connection_string"
```

### 4. Run the server

```bash
# Development
npm run dev

# Production
npm start
```

Server runs on `http://localhost:7000`

---

## 🔐 Authentication

All protected routes require an `Authorization` header in this format:

```
Authorization: User <your_jwt_token>
```

Or for admin routes:

```
Authorization: Admin <your_jwt_token>
```

---

## 📡 API Endpoints

### 🔑 Auth Routes — `/auth`

| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/auth/signUp` | Register a new user | ❌ |
| POST | `/auth/signIn` | Login and get token | ❌ |

#### Sign Up Body
```json
{
  "username": "heba",
  "email": "heba@gmail.com",
  "password": "123456",
  "confirmPassword": "123456",
  "phone": "01012345678",
  "gender": "female",
  "role": "User"
}
```

#### Sign In Body
```json
{
  "email": "heba@gmail.com",
  "password": "123456"
}
```

---

### 👤 User Routes — `/user`

| Method | Endpoint | Description | Auth Required | Role |
|--------|----------|-------------|---------------|------|
| GET | `/user/` | Get all users | ✅ | Admin |
| GET | `/user/me` | Get my profile | ✅ | User, Admin |
| PATCH | `/user/updateUserProfile` | Update profile | ✅ | User, Admin |
| PATCH | `/user/changePassword` | Change password | ✅ | User, Admin |
| DELETE | `/user/deleteAccount` | Delete account | ✅ | User, Admin |

#### Update Profile Body (all optional)
```json
{
  "username": "new_name",
  "phone": "01098765432",
  "gender": "female",
  "address": "Cairo, Egypt"
}
```

#### Change Password Body
```json
{
  "oldPassword": "123456",
  "newPassword": "newpass123",
  "confirmPassword": "newpass123"
}
```

---

### 💌 Message Routes — `/message`

| Method | Endpoint | Description | Auth Required | Role |
|--------|----------|-------------|---------------|------|
| POST | `/message/send` | Send a message | ✅ | User |
| GET | `/message/all?flag=inbox` | Get inbox messages | ✅ | User, Admin |
| GET | `/message/all?flag=outbox` | Get outbox messages | ✅ | User, Admin |
| GET | `/message/get/:messageID` | Get single message | ✅ | User, Admin |
| PATCH | `/message/update/:messageID` | Update a message | ✅ | User |
| DELETE | `/message/delete/:messageID` | Delete a message | ✅ | User, Admin |

#### Send Message Body
```json
{
  "content": "Hello! This is an anonymous message.",
  "reciever": "64abc123def456ghi789jkl0"
}
```

---

## 🔒 Security Features

- Passwords hashed with **bcrypt**
- Phone numbers encrypted with **AES (CryptoJS)**
- JWT tokens with expiry
- Automatic **token refresh** on expiry
- Role-based access control (**User** / **Admin**)
- Input validation with **Joi** on all routes

---

## 👩‍💻 Developed By

**Heba Hossam** — NTI Internship Project
