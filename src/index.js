require('dotenv').config();
const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');

const app = express();

// Middleware
app.use(cors({ origin: ['http://localhost:5173', 'http://localhost:8080', 'http://localhost:3000'], credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Routes
const authRoutes = require('./routes/auth.routes');
const personalRoutes = require('./routes/personal.routes');
const inventarioRoutes = require('./routes/inventario.routes');
const presupuestoRoutes = require('./routes/presupuesto.routes');
const eventosRoutes = require('./routes/eventos.routes');
const galeriaRoutes = require('./routes/galeria.routes');
const reportesRoutes = require('./routes/reportes.routes');
const serviciosRoutes = require('./routes/servicios.routes');
const dashboardRoutes = require('./routes/dashboard.routes');
const configRoutes = require('./routes/config.routes');

app.use('/api/auth', authRoutes);
app.use('/api/personal', personalRoutes);
app.use('/api/inventario', inventarioRoutes);
app.use('/api/presupuesto', presupuestoRoutes);
app.use('/api/eventos', eventosRoutes);
app.use('/api/galeria', galeriaRoutes);
app.use('/api/reportes', reportesRoutes);
app.use('/api/servicios', serviciosRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/config', configRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Error interno del servidor', message: err.message });
});

// Connect to MongoDB and start server
const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/bombero';

mongoose.connect(MONGODB_URI)
  .then(() => {
    console.log('✅ Conectado a MongoDB - Base de datos: bombero');
    app.listen(PORT, () => {
      console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('❌ Error conectando a MongoDB:', err.message);
    process.exit(1);
  });

module.exports = app;
