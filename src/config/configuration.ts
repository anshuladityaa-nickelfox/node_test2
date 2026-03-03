export default () => ({
  port: parseInt(process.env.PORT ?? '3000', 10),
  apiPrefix: process.env.API_PREFIX ?? '/api/v1',
  database: {
    url: process.env.DATABASE_URL ?? './data/my_app5.db',
  },
  jwt: {
    secret: process.env.JWT_SECRET ?? 'changeme_use_a_long_random_string_in_production',
    expiration: process.env.JWT_EXPIRATION ?? '15m',
    refreshSecret: process.env.JWT_REFRESH_SECRET ?? 'changeme_refresh_secret',
    refreshExpiration: process.env.JWT_REFRESH_EXPIRATION ?? '7d',
  },
  mail: {
    host: process.env.MAIL_HOST ?? 'smtp.example.com',
    port: parseInt(process.env.MAIL_PORT ?? '587', 10),
    user: process.env.MAIL_USER ?? 'user@example.com',
    pass: process.env.MAIL_PASS ?? 'password',
    from: process.env.MAIL_FROM ?? 'no-reply@example.com',
  },
  uploads: {
    destination: process.env.UPLOAD_DEST ?? './uploads',
  },
  pagination: {
    defaultPageSize: parseInt(process.env.DEFAULT_PAGE_SIZE ?? '10', 10),
    maxPageSize: parseInt(process.env.MAX_PAGE_SIZE ?? '100', 10),
  },
});
