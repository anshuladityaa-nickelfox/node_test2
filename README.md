# my_app8

A NestJS application with RBAC, Mail, File Upload, Notifications, and Logging.

## Setup

1.  **Clone the repository:**
    ```bash
    git clone <repository-url> my_app8
    cd my_app8
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Environment Variables:**
    Create a `.env` file in the project root based on `.env.example` and fill in your details.

    ```ini
    # .env
    NODE_ENV=development
    PORT=3000

    DATABASE_URL=./data/my_app8.db

    JWT_SECRET=your_jwt_secret_key
    JWT_EXPIRATION=15m
    JWT_REFRESH_SECRET=your_jwt_refresh_secret_key
    JWT_REFRESH_EXPIRATION=7d

    MAIL_HOST=smtp.mailtrap.io
    MAIL_PORT=2525
    MAIL_USER=your_mailtrap_user
    MAIL_PASS=your_mailtrap_password
    MAIL_FROM=no-reply@my_app8.com

    UPLOAD_DEST=./uploads

    NOTIFICATION_EMAIL_ENABLED=true
    ```

4.  **Run Migrations:**
    This will create the database schema and seed initial roles.
    ```bash
    npm run migration:run
    ```

## Running the app

```bash
# development
npm run start:dev

# production mode
npm run start:prod
```

## API Endpoints

The application will be available at `http://localhost:3000`.
API endpoints are typically prefixed with `/api/v1`.

*   **Health Check**: `GET /api/v1/health`
*   **Auth**:
    *   `POST /api/v1/auth/register`
    *   `POST /api/v1/auth/login`
    *   `POST /api/v1/auth/refresh`
    *   `POST /api/v1/auth/logout`
    *   `GET /api/v1/auth/profile` (Requires JWT)
*   **Users**:
    *   `GET /api/v1/users` (Requires ADMIN role)
    *   `GET /api/v1/users/:id` (Requires ADMIN role)
    *   `PATCH /api/v1/users/:id` (Requires ADMIN role)
    *   `DELETE /api/v1/users/:id` (Requires ADMIN role)
*   **Uploads**:
    *   `POST /api/v1/uploads` (Requires JWT)
*   **Notifications**:
    *   `POST /api/v1/notifications/send` (Requires JWT)
    *   `GET /api/v1/notifications` (Requires JWT, paginated)
    *   `PATCH /api/v1/notifications/:id/read` (Requires JWT)

## Migrations

To generate a new migration:
```bash
npm run migration:generate
```
This will create a new migration file in `src/migrations`. Edit it to define your schema changes.

To run pending migrations:
```bash
npm run migration:run
```
