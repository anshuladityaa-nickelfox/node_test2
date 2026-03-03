# my_app5

## Description

A production-ready NestJS application with RBAC, Mail, File Upload, Notifications, and Logging services.

## Installation

```bash
$ npm install
```

## Running the app

```bash
# development
$ npm run start:dev

# production mode
$ npm run start:prod
```

## Database Migrations

To run pending migrations:
```bash
$ npm run migration:run
```

To generate a new migration (e.g., after changing entities):
```bash
$ npm run migration:generate
```

## Environment Variables

Create a `.env` file based on `.env.example` and fill in the necessary values.

```
# Application
NODE_ENV=development
PORT=3000
API_PREFIX=/api/v1

# Database
DATABASE_URL=./data/my_app5.db

# JWT Authentication
JWT_SECRET=changeme_use_a_long_random_string_in_production
JWT_EXPIRATION=15m
JWT_REFRESH_SECRET=changeme_refresh_secret
JWT_REFRESH_EXPIRATION=7d

# Mailer
MAIL_HOST=smtp.example.com
MAIL_PORT=587
MAIL_USER=user@example.com
MAIL_PASS=password
MAIL_FROM=no-reply@example.com

# File Uploads
UPLOAD_DEST=./uploads

# Pagination
DEFAULT_PAGE_SIZE=10
MAX_PAGE_SIZE=100
```
