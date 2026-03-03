import { utilities as nestWinstonModuleUtilities, WinstonModuleOptions } from 'nest-winston';
import * as winston from 'winston';
import 'winston-daily-rotate-file';

const { combine, timestamp, json, colorize, align, printf } = winston.format;

const consoleFormat = printf(({ level, message, context, timestamp }) => {
  return `${timestamp} [${context}] ${level}: ${message}`;
});

export const winstonConfig: WinstonModuleOptions = {
  levels: winston.config.npm.levels,
  format: combine(
    timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
    json(),
  ),
  transports: [
    new winston.transports.Console({
      level: 'debug',
      format: combine(
        colorize({ all: true }),
        align(),
        consoleFormat,
        // nestWinstonModuleUtilities.format.nestLike('my_app5', { prettyPrint: true }), // Alternative for NestJS-like console output
      ),
    }),
    new winston.transports.DailyRotateFile({
      level: 'info',
      filename: 'logs/combined-%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      zippedArchive: true,
      maxSize: '20m',
      maxFiles: '14d',
      format: combine(timestamp(), json()),
    }),
    new winston.transports.DailyRotateFile({
      level: 'error',
      filename: 'logs/error-%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      zippedArchive: true,
      maxSize: '20m',
      maxFiles: '14d',
      format: combine(timestamp(), json()),
    }),
  ],
};
