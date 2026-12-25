import winston from 'winston';

const { combine, timestamp, printf, colorize, json, errors } = winston.format;

const isProduction = process.env.NODE_ENV === 'production';

const devFormat = printf(({ level, message, timestamp: ts, stack }) => {
  return `${String(ts)} ${level}: ${String(stack ?? message)}`;
});

export const logger = winston.createLogger({
  level: process.env.NODE_ENV === 'development' ? 'debug' : 'info',
  format: combine(
    timestamp(),
    errors({ stack: true }),
    isProduction ? json() : combine(colorize(), devFormat),
  ),
  defaultMeta: { service: 'chat-backend' },
  transports: [new winston.transports.Console()],
});
