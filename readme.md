# Roxiler Systems - Store Rating Portal

A modern, role-based store rating application built with a Node.js/Express + Prisma (PostgreSQL) backend and a React + Tailwind CSS v4 frontend. The application features user authentication, role-based dashboards, and interactive rating capabilities.

---

## Key Features by User Role

| Role            | Privileges & Capabilities                                                                                                                                                                                                                                                                                  |
| :-------------- | :--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Admin**       | • View system-wide stats (total users, stores, ratings).<br>• Manage and filter users by search and role.<br>• Create new users (Admins, Users, or Store Owners).<br>• Create stores and assign them to Store Owners (selects from owners without stores).<br>• View all stores and their average ratings. |
| **Store Owner** | • Dedicated dashboard showing overall store performance (hasStore status).<br>• View average rating in real-time.<br>• View a detailed list of all customer ratings (user name, email, rating value, and date).                                                                                            |
| **Normal User** | • Browse all available stores.<br>• Search stores by name or address.<br>• Sort stores by name, address, overall rating, or personal rating.<br>• Rate stores on a scale of 1 to 5 stars.                                                                                                                  |
| **Shared**      | • User Signup and Login interfaces.<br>• Secure JWT-based session persistence.<br>• User Profile navigation & Change Password feature.                                                                                                                                                                     |

---

## Technology Stack

### Backend

- **Framework**: Express.js
- **Runtime & Language**: Node.js with TypeScript (`tsx` for execution)
- **Database ORM**: Prisma Client
- **Database**: PostgreSQL
- **Security & Auth**: `bcryptjs` for password hashing, `jsonwebtoken` for secure JWT sessions
- **Validation**: Zod schema-based request validation

### Frontend

- **Framework**: React with Vite
- **Styling**: Tailwind CSS v4 (using `@tailwindcss/vite` compiler integration)
- **State Management**: Redux Toolkit & RTK Query for backend API synchronization
- **Form Handling**: React Hook Form with Zod schema resolver
- **Component Library**: shadcn/ui components
- **Notifications**: Sonner toasts for instant user feedback

---

## Setup & Installation

### 1. Prerequisites

- **Node.js**: `v18.x` or higher recommended.
- **PostgreSQL Database**: Ensure PostgreSQL server is running locally or remotely.

### 2. Configure Environment Variables

1. Copy `.env.example` to create `.env`:
   ```bash
   cp .env.example .env
   ```
2. Update the environment parameters inside `.env`:
   - `DATABASE_URL`: Your PostgreSQL connection string. E.g., `postgresql://username:password@localhost:5432/database_name`
   - `JWT_SECRET`: A secure random secret key for signing JSON Web Tokens.

### 3. Install Dependencies

Initialize package packages for both backend and frontend applications:

- **Root (Backend) dependencies**:
  ```bash
  npm install
  ```
- **Frontend dependencies**:
  ```bash
  cd frontend
  npm install
  cd ..
  ```

### 4. Database Initialization (Prisma Setup)

Ensure your database is running, then run the following schema commands from the workspace root:

1. **Generate Prisma Client**:
   ```bash
   npx prisma generate
   ```
2. **Synchronize DB Schema**:
   Create the database tables based on the schema mapping:
   ```bash
   npx prisma db push
   ```
3. **Seed Database**:
   Populate your database tables with dummy users, stores, and ratings for testing purposes:
   ```bash
   npx prisma db seed
   ```

---

## Running the Application

There are two primary modes to run the application:

### Development Mode (Recommended for Iteration)

In development, the backend and frontend are run in separate terminal processes.

1. **Start Backend Server**:
   From the workspace root directory, start the server with:

   ```bash
   npm run dev
   ```

   The backend API will start listening at [http://localhost:3000](http://localhost:3000).

2. **Start Frontend Dev Server**:
   In a separate terminal, navigate to the `frontend/` directory and execute:
   ```bash
   npm run dev
   ```
   Open [http://localhost:5173](http://localhost:5173) in your browser to interact with the application.

### Production Mode

In production, the React frontend is built into static assets that are directly served by the Express backend.

1. **Build Frontend Bundle**:
   Navigate to the `frontend/` directory and build the assets:

   ```bash
   npm run build
   ```

   This compiles and outputs the optimized React build inside `frontend/dist` folder.

2. **Run Express Server**:
   From the root folder, launch the backend:
   ```bash
   npm run dev
   ```
   Access the fully bundled website at [http://localhost:3000](http://localhost:3000).
   Please note both frontend and backend will be served on the same port i.e. 3000 to avoid CORS issues.

---

## Default Test Accounts

Use the following pre-seeded credentials to test the various roles after running the seed script:

| Role            | Email Address            | Password        | Details                                         |
| :-------------- | :----------------------- | :-------------- | :---------------------------------------------- |
| **Admin**       | `admin@roxiler.com`      | `AdminPass!123` | Can access full store and user admin panels     |
| **Store Owner** | `john.doe@roxiler.com`   | `UserPass!123`  | Owner of "John's Electronics"                   |
| **Store Owner** | `jane.smith@roxiler.com` | `UserPass!123`  | Owner of "Jane's Boutique"                      |
| **Normal User** | `alice.j@roxiler.com`    | `UserPass!123`  | Has pre-filled ratings for both stores          |
| **Normal User** | `bob.w@roxiler.com`      | `UserPass!123`  | Has pre-filled ratings for "John's Electronics" |

---

## API Routes Reference

All API calls are prefixed with `/api`.

| Route                          | Method     | Access        | Description                                            |
| :----------------------------- | :--------- | :------------ | :----------------------------------------------------- |
| `/auth/signup`                 | POST       | Public        | User self-registration                                 |
| `/auth/login`                  | POST       | Public        | User authentication; returns JWT token and details     |
| `/auth/change-password`        | POST       | Authenticated | Change current user's password                         |
| `/user/stores`                 | GET        | User          | Get and filter list of stores with overall & my rating |
| `/user/stores/:id/rate`        | POST       | User          | Rate a specific store (1-5 stars)                      |
| `/store-owner/dashboard`       | GET        | Store Owner   | Get own store statistics & rating comments list        |
| `/admin/dashboard`             | GET        | Admin         | Get global statistics counts                           |
| `/admin/users`                 | GET / POST | Admin         | Get list of all users / create a user                  |
| `/admin/users/:id`             | GET        | Admin         | Get user details                                       |
| `/admin/stores`                | GET / POST | Admin         | Get list of all stores / create new store              |
| `/admin/owners-without-stores` | GET        | Admin         | Get list of store owners who do not own any store      |
