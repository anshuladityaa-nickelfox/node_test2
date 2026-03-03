export default () => ({
  port: parseInt(process.env.PORT || '3000', 10),
  database: {
    url: process.env.DATABASE_URL || './data/my_app8.db',
  },
  jwt: {
    secret: process.env.JWT_SECRET || 'supersecretjwtkey',
    expiration: process.env.JWT_EXPIRATION || '15m',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'supersecretrefreshkey',
    refreshExpiration: process.env.JWT_REFRESH_EXPIRATION || '7d',
  },
  mail: {
    host: process.env.MAIL_HOST || 'smtp.example.com',
    port: parseInt(process.env.MAIL_PORT || '587', 10),
    user: process.env.MAIL_USER || 'user@example.com',
    pass: process.env.MAIL_PASS || 'password',
    from: process.env.MAIL_FROM || 'no-reply@example.com',
  },
  upload: {
    destination: process.env.UPLOAD_DEST || './uploads',
  },
  notification: {
    emailEnabled: process.env.NOTIFICATION_EMAIL_ENABLED === 'true',
  },
});
