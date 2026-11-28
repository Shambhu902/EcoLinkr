import express from 'express';
import authRoutes from './routes/authRoutes.js';

const app = express();

// No CORS here: this service is internal and only reachable through the API gateway.
app.use(express.json());
// Express 5 leaves req.body undefined when no body is sent; normalise so handlers can destructure safely
app.use((req: express.Request, _res: express.Response, next: express.NextFunction) => {
  if (req.body === undefined) req.body = {};
  next();
});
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
