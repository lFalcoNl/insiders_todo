import express from 'express';
import cors from 'cors';
import { errorHandler, notFoundHandler } from './common/error-handler';
import authRouter from './auth/auth.routes';
import taskRouter from './tasks/task.routes';

const app = express();

app.use(cors({ origin: process.env.CLIENT_URL ?? 'http://localhost:5173' }));
app.use(express.json({ limit: '10kb' }));

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});
app.use('/api/auth', authRouter);
app.use('/api/tasks', taskRouter);
app.use(notFoundHandler);
app.use(errorHandler);

export default app;
