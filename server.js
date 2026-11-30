const express = require('express');
const cors = require('cors');
const http = require('http');
const mongoose = require('mongoose');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);

const PORT = process.env.PORT || 3000;
const MONGODB_URI = process.env.MONGODB_URI;

const allowedOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((o) => o.trim())
  .filter(Boolean);

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error('Origen no permitido por CORS'));
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
};

app.use(cors(corsOptions));
app.use(express.json());

const io = new Server(server, {
  cors: corsOptions,
});

// Pasar 'io' a las rutas
app.set('io', io);

// Health check para Railway
app.get('/health', (req, res) => {
  const dbConnected = mongoose.connection.readyState === 1;
  if (!dbConnected) {
    return res.status(503).json({
      status: 'degraded',
      database: 'disconnected',
      timestamp: new Date().toISOString(),
    });
  }
  return res.status(200).json({
    status: 'ok',
    database: 'connected',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

const reservasRoutes = require('./routes/reservasRoutes');
app.use('/api', reservasRoutes);

io.on('connection', (socket) => {
  console.log('Cliente conectado');
});

async function startServer() {
  if (!MONGODB_URI) {
    console.error('Falta la variable de entorno MONGODB_URI');
    process.exit(1);
  }

  try {
    await mongoose.connect(MONGODB_URI);
    console.log('Conectado a MongoDB Atlas');
    server.listen(PORT, () => {
      console.log(`Servidor ejecutándose en puerto ${PORT}`);
    });
  } catch (err) {
    console.error('Error al conectar con MongoDB Atlas:', err.message);
    process.exit(1);
  }
}

startServer();