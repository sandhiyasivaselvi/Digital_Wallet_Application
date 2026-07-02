const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');

// Load environment configurations
dotenv.config();

const connectDB = require('./config/db.cjs');
const { errorHandler } = require('./middleware/errorMiddleware.cjs');

// Connect to database
connectDB();

const app = express();
const server = http.createServer(app);

// Initialize Socket.io
const io = socketIo(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE']
  }
});

// Configure CORS and JSON parsing middlewares
app.use(cors());
app.use(express.json());

// Pass Socket.io instance to controllers on request
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Import route files
const authRoutes = require('./routes/authRoutes.cjs');
const walletRoutes = require('./routes/walletRoutes.cjs');
const billRoutes = require('./routes/billRoutes.cjs');
const transactionRoutes = require('./routes/transactionRoutes.cjs');
const analyticsRoutes = require('./routes/analyticsRoutes.cjs');
const notificationRoutes = require('./routes/notificationRoutes.cjs');

// Mount routes
app.use('/api/auth', authRoutes);
app.use('/api/wallet', walletRoutes);
app.use('/api/bills', billRoutes);
app.use('/api/transactions', transactionRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/notifications', notificationRoutes);

// Socket.io event triggers
io.on('connection', (socket) => {
  console.log(`[Socket] New connection established: Client ID ${socket.id}`);

  socket.on('disconnect', () => {
    console.log(`[Socket] Connection terminated: Client ID ${socket.id}`);
  });
});

// Serve frontend build statically in production
const distPath = path.join(__dirname, 'dist');
app.use(express.static(distPath));

app.get('*', (req, res, next) => {
  // If the request starts with /api, pass it through (it's an invalid API path)
  if (req.url.startsWith('/api')) {
    res.status(404);
    return next(new Error(`API Route not found: ${req.method} ${req.url}`));
  }
  
  // Otherwise, route static HTML (Vite router fallback)
  res.sendFile(path.join(distPath, 'index.html'), (err) => {
    if (err) {
      res.status(200).send('PaySphere Server Running. Frontend assets not built yet.');
    }
  });
});

// Global Error Middleware
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`[Server] PaySphere backend active in ${process.env.NODE_ENV || 'development'} mode on port: ${PORT}`);
});
