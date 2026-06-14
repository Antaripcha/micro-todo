# Todo Microservices Application

A production-ready microservices architecture built with **Node.js**, **Express.js**, **MongoDB**, and **JWT**.

---

## Architecture Overview

```
Client
  │
  ▼
┌─────────────────────────────┐
│       API Gateway           │  :3000
│  (http-proxy-middleware)    │
└────────────┬────────────────┘
             │
     ┌───────┴────────┐
     ▼                ▼
┌─────────┐     ┌─────────────┐
│  Auth   │     │    Todo     │
│ Service │     │   Service   │
│  :3001  │     │    :3002    │
└────┬────┘     └──────┬──────┘
     │                 │
     ▼                 ▼
┌──────────┐   ┌──────────────┐
│ auth_db  │   │   todo_db    │
│ (Mongo)  │   │   (Mongo)    │
└──────────┘   └──────────────┘
```

---

## Folder Structure

```
todo-microservices/
├── api-gateway/
│   ├── src/
│   │   └── index.js          # Proxy routing logic
│   ├── .env
│   ├── .env.example
│   └── package.json
│
├── auth-service/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js         # MongoDB connection
│   │   ├── controllers/
│   │   │   └── authController.js
│   │   ├── middleware/
│   │   │   └── errorHandler.js
│   │   ├── models/
│   │   │   └── User.js
│   │   ├── routes/
│   │   │   └── authRoutes.js
│   │   └── index.js
│   ├── .env
│   ├── .env.example
│   └── package.json
│
├── todo-service/
│   ├── src/
│   │   ├── config/
│   │   │   └── db.js         # MongoDB connection
│   │   ├── controllers/
│   │   │   └── todoController.js
│   │   ├── middleware/
│   │   │   ├── authMiddleware.js  # Calls auth-service to verify JWT
│   │   │   └── errorHandler.js
│   │   ├── models/
│   │   │   └── Todo.js
│   │   ├── routes/
│   │   │   └── todoRoutes.js
│   │   └── index.js
│   ├── .env
│   ├── .env.example
│   └── package.json
│
├── package.json              # Root convenience scripts
├── .gitignore
└── README.md
```

---

## Prerequisites

- [Node.js](https://nodejs.org/) v18+
- [MongoDB](https://www.mongodb.com/) running locally on port `27017`
- npm v9+

---

## Setup & Installation

### 1. Install dependencies for all services

```bash
cd todo-microservices
npm run install:all
```

Or install each manually:

```bash
cd api-gateway && npm install
cd ../auth-service && npm install
cd ../todo-service && npm install
```

### 2. Configure environment variables

Each service already ships with a `.env` file ready to use. Review and update values as needed:

**`auth-service/.env`**
```env
PORT=3001
MONGO_URI=mongodb://localhost:27017/auth_db
JWT_SECRET=your_super_secret_jwt_key_change_this_in_production
JWT_EXPIRES_IN=7d
```

**`todo-service/.env`**
```env
PORT=3002
MONGO_URI=mongodb://localhost:27017/todo_db
AUTH_SERVICE_URL=http://localhost:3001
```

**`api-gateway/.env`**
```env
PORT=3000
AUTH_SERVICE_URL=http://localhost:3001
TODO_SERVICE_URL=http://localhost:3002
```

### 3. Start MongoDB

```bash
mongod
# or if using brew services:
brew services start mongodb-community
```

### 4. Start all services (3 separate terminals)

```bash
# Terminal 1 – Auth Service
cd auth-service && npm run dev

# Terminal 2 – Todo Service
cd todo-service && npm run dev

# Terminal 3 – API Gateway
cd api-gateway && npm run dev
```

All traffic goes through the **API Gateway on port 3000**.

---

## API Reference

All requests go to `http://localhost:3000`.

### Auth Routes

| Method | Endpoint               | Access | Description      |
|--------|------------------------|--------|------------------|
| POST   | `/api/auth/register`   | Public | Register user    |
| POST   | `/api/auth/login`      | Public | Login user       |
| GET    | `/api/auth/verify`     | Token  | Verify JWT       |

#### POST /api/auth/register
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "secret123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "User registered successfully",
  "token": "<jwt_token>",
  "user": { "id": "...", "name": "John Doe", "email": "john@example.com" }
}
```

#### POST /api/auth/login
```json
{
  "email": "john@example.com",
  "password": "secret123"
}
```

---

### Todo Routes

All todo routes require `Authorization: Bearer <token>` header.

| Method | Endpoint           | Description         |
|--------|--------------------|---------------------|
| GET    | `/api/todos`       | Get all user todos  |
| POST   | `/api/todos`       | Create a todo       |
| GET    | `/api/todos/:id`   | Get todo by ID      |
| PUT    | `/api/todos/:id`   | Update a todo       |
| DELETE | `/api/todos/:id`   | Delete a todo       |

#### POST /api/todos
```json
{
  "title": "Buy groceries",
  "description": "Milk, eggs, bread",
  "priority": "high"
}
```

#### GET /api/todos (with optional filters)
```
GET /api/todos?completed=false&priority=high&page=1&limit=10
```

#### PUT /api/todos/:id
```json
{
  "title": "Buy groceries",
  "completed": true,
  "priority": "low"
}
```

---

## Health Checks

```bash
curl http://localhost:3000/health   # API Gateway
curl http://localhost:3001/health   # Auth Service
curl http://localhost:3002/health   # Todo Service
```

---

## Key Design Decisions

| Concern            | Approach                                                       |
|--------------------|----------------------------------------------------------------|
| Authentication     | JWT issued by Auth Service; Todo Service validates via HTTP    |
| User ownership     | `userId` stored on every todo; queries always filter by it     |
| Error handling     | Centralised middleware in each service                         |
| Proxy              | `http-proxy-middleware` in API Gateway; no business logic      |
| Separation of DBs  | `auth_db` and `todo_db` are fully independent                  |
| Pagination         | Built into `GET /api/todos` via `page` + `limit` params        |
