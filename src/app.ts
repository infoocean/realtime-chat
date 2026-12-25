import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env';
import { isFirebaseInitialized } from './config/firebase';
import { openApiSpec } from './config/swagger';
import { chatRoutes } from './modules/chats/chat.routes';
import { messageRoutes } from './modules/messages/message.routes';
import { readReceiptRoutes } from './modules/read-receipts/read-receipt.routes';
import { userRoutes } from './modules/users/user.routes';
import { errorHandler } from './middleware/error.middleware';
import { notFoundHandler } from './middleware/not-found.middleware';

export const app = express();

app.disable('x-powered-by');
app.use(helmet());

const corsOrigins =
  env.CORS_ORIGIN === '*'
    ? '*'
    : env.CORS_ORIGIN.split(',').map((origin) => origin.trim());

app.use(
  cors({
    origin: corsOrigins,
  }),
);

app.use(express.json({ limit: '1mb' }));

app.get('/health', (_req, res) => {
  res.status(200).json({
    success: true,
    message: 'OK',
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      firebaseInitialized: isFirebaseInitialized(),
    },
  });
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openApiSpec));

app.use('/api/chat', chatRoutes);
app.use('/api/chat', messageRoutes);
app.use('/api/chat', readReceiptRoutes);
app.use('/api/user', userRoutes);

app.use(notFoundHandler);
app.use(errorHandler);
