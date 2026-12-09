import express from 'express';
import cors from 'cors';
import { errorHandler } from './common/error-handler';
import authRouter from './auth/auth.routes';
import taskRouter from './tasks/task.routes';
const app = express();

app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});
app.use('/api/auth', authRouter);
app.use('/api/tasks', taskRouter);
app.use(errorHandler);

export default app;
