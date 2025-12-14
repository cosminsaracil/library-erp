# Library Management System

A full-stack library management web application built with Spring Boot (Java EE) backend and Next.js frontend.

## Features

- **User Management**: Registration with ID document upload, admin activation
- **Book Management**: CRUD operations, PDF uploads, physical copy tracking
- **Loan Management**: Book lending, return tracking, penalty calculation (50 RON/day)
- **Search & Browse**: Advanced search by title, author, category, publisher, year
- **Digital Downloads**: PDF download for registered users
- **Email Notifications**: Automatic reminders 1 day before due date
- **Role-Based Access**: Separate interfaces for users and admins

## Tech Stack

### Backend
- Spring Boot 3.2.0
- Spring Data JPA / Hibernate
- Spring Security with JWT
- MySQL Database
- Maven

### Frontend
- Next.js 16
- React 19
- TypeScript
- Tailwind CSS
- React Query (TanStack Query)
- Axios
- React Hook Form + Zod

## Prerequisites

- Java 17+
- Node.js 18+
- MySQL 8.0+ (running on port 3306)
- Maven 3.6+

## Setup Instructions

### Database Setup

1. Ensure MySQL is running on port 3306
2. Default credentials:
   - Username: `root`
   - Password: `admin`
3. The application will create the database `library_db` automatically on first run

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd project-be
   ```

2. Update `src/main/resources/application.properties`:
   - Verify database credentials
   - Update JWT secret (change `jwt.secret` to a secure random string)
   - Configure email settings (Gmail SMTP):
     ```
     spring.mail.username=your-email@gmail.com
     spring.mail.password=your-app-password
     ```

3. Build and run:
   ```bash
   mvn clean install
   mvn spring-boot:run
   ```

4. Backend will run on `http://localhost:8080`

### Frontend Setup

1. Navigate to the frontend directory:
   ```bash
   cd project-fe
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Run development server:
   ```bash
   npm run dev
   ```

4. Frontend will run on `http://localhost:3000`

## Default Admin Account

To create an admin account, you can either:
1. Register a new user and manually update the database to set `role = 'ADMIN'` and `is_active = true`
2. Or use a database script to insert an admin user

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login
- `GET /api/auth/me` - Get current user

### Books
- `GET /api/books` - List all books
- `GET /api/books/search` - Search books
- `GET /api/books/{id}` - Get book details
- `POST /api/books` - Create book (ADMIN)
- `PUT /api/books/{id}` - Update book (ADMIN)
- `DELETE /api/books/{id}` - Delete book (ADMIN)
- `GET /api/books/{id}/pdf` - Download PDF
- `POST /api/books/{id}/copies` - Add physical copy (ADMIN)

### Categories
- `GET /api/categories` - List all categories
- `POST /api/categories` - Create category (ADMIN)
- `PUT /api/categories/{id}` - Update category (ADMIN)
- `DELETE /api/categories/{id}` - Delete category (ADMIN)

### Loans
- `GET /api/loans/active` - Get active loans
- `GET /api/loans/history` - Get loan history
- `GET /api/loans/overdue` - Get overdue loans
- `GET /api/loans/my-loans` - Get current user's loans
- `POST /api/loans` - Create loan (ADMIN)
- `PUT /api/loans/{id}/return` - Return book (ADMIN)

### Users (ADMIN only)
- `GET /api/users` - List all users
- `GET /api/users/pending` - Get pending users
- `PUT /api/users/{id}/activate` - Activate user
- `PUT /api/users/{id}/deactivate` - Deactivate user
- `DELETE /api/users/{id}` - Delete user

## File Uploads

- Upload directory: `project-be/uploads/` (created automatically)
- Supported formats:
  - ID Documents: PDF, JPG, PNG
  - Book PDFs: PDF only
- Max file size: 10MB

## Email Configuration

The system sends email notifications:
- Account activation confirmation
- Due date reminders (1 day before)

Configure Gmail SMTP in `application.properties`:
1. Enable 2-factor authentication
2. Generate an app password
3. Use the app password in configuration

## Penalty Calculation

- Overdue loans incur a penalty of 50 RON per day
- Penalties are calculated in real-time
- Displayed in the admin dashboard and user's loan list

## Project Structure

```
project-be/
├── src/main/java/com/library/
│   ├── config/          # Security, JWT, CORS configuration
│   ├── controller/      # REST controllers
│   ├── dto/            # Data transfer objects
│   ├── entity/         # JPA entities
│   ├── repository/     # Data repositories
│   ├── service/        # Business logic
│   ├── scheduler/      # Email scheduler
│   ├── exception/      # Exception handlers
│   └── util/           # Utilities (JWT)
└── uploads/            # File uploads directory

project-fe/
├── src/
│   ├── app/            # Next.js pages
│   ├── components/     # React components
│   ├── lib/            # API client
│   ├── store/          # State management
│   ├── types/          # TypeScript types
│   └── providers/      # React providers
```

## Development Notes

- Backend uses JWT for authentication (stored in localStorage on frontend)
- CORS is configured for `http://localhost:3000`
- Database schema is auto-generated (Hibernate DDL)
- File uploads are stored outside the webroot for security

## Troubleshooting

1. **Database connection error**: Verify MySQL is running and credentials are correct
2. **CORS errors**: Check `cors.allowed-origins` in `application.properties`
3. **File upload fails**: Ensure `uploads/` directory exists and has write permissions
4. **Email not sending**: Verify SMTP credentials and app password

## License

This project is for educational purposes.

