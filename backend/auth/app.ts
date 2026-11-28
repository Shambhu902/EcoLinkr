import express from 'express';
import cors from 'cors';
import authRoutes from './routes/authRoutes.js';

const app = express();

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check
app.get('/health', (_req, res) => {
  res.json({
    service: 'auth',
    status: 'running',
    timestamp: new Date().toISOString(),
  });
});

// Mount routes
app.use('/', authRoutes);

// Global Error Handler
app.use((err: any, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  console.error('Auth Service Error:', err);
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'Internal Server Error in Auth Service',
  });
});

export default app;
