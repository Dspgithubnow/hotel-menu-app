require('dotenv').config();
const express  = require('express');
const path     = require('path');
const cors     = require('cors');
const helmet   = require('helmet');
const morgan   = require('morgan');
const rateLimit = require('express-rate-limit');
const http     = require('http');
const { Server } = require('socket.io');

const connectDB  = require('./config/database');
const Admin      = require('./models/Admin');
const HotelSettings = require('./models/HotelSettings');

const app  = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

// Make io accessible to routes
app.set('io', io);

// FIX: Default PORT matches .env (3000 not 3001)
const PORT = process.env.PORT || 3000;

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  
  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// ── Database ──────────────────────────────────────────────────
connectDB().then(async () => {
  // Auto-create first admin from .env on first run
  const count = await Admin.countDocuments();
  if (count === 0 && process.env.ADMIN_USERNAME && process.env.ADMIN_PASSWORD) {
    await Admin.create({
      username: process.env.ADMIN_USERNAME,
      password: process.env.ADMIN_PASSWORD,
    });
    console.log(`👤 Default admin created: ${process.env.ADMIN_USERNAME} / ${process.env.ADMIN_PASSWORD}`);
  }
  // Auto-create hotel settings stub
  const scount = await HotelSettings.countDocuments();
  if (scount === 0) {
    await HotelSettings.create({ hotelName: process.env.APP_NAME || 'Grand Palace Hotel' });
    console.log('🏨 Default hotel settings created');
  }
});

// ── Security / Middleware ─────────────────────────────────────
app.use(helmet({
  contentSecurityPolicy: false, // allow inline scripts in HTML files
  crossOriginEmbedderPolicy: false,
}));
app.use(cors());
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Rate limiter for auth endpoints
app.use('/api/auth/login', rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 20,
  message: { success: false, message: 'Too many login attempts. Try again in 15 minutes.' },
}));

// ── Static Files ──────────────────────────────────────────────
const frontendDir = path.join(__dirname, '..', 'frontend');
app.use(express.static(frontendDir));

// FIX: Serve uploaded images — path now correctly points to routes/uploads
// (menu.js stores files in path.join(__dirname, 'uploads') where __dirname = files/routes)
const uploadsDir = path.join(__dirname, 'routes', 'uploads');
app.use('/uploads', express.static(uploadsDir));

// Keep the explicit GET route as a fallback with better error handling
app.get('/uploads/:filename', (req, res) => {
  const filePath = path.join(uploadsDir, req.params.filename);
  res.sendFile(filePath, (err) => {
    if (err) {
      res.status(404).json({ error: 'File not found' });
    }
  });
});

// Debug endpoint to check uploads
app.get('/debug/uploads', (req, res) => {
  const fs = require('fs');
  try {
    const files = fs.existsSync(uploadsDir) ? fs.readdirSync(uploadsDir) : [];
    res.json({ uploadsDir, files });
  } catch (e) {
    res.json({ uploadsDir, files: [], error: e.message });
  }
});

// ── API Routes ────────────────────────────────────────────────
app.use('/api/auth',       require('./routes/auth'));
app.use('/api/menu',       require('./routes/menu'));
app.use('/api/categories', require('./routes/categories'));
app.use('/api/settings',   require('./routes/settings'));

// ── Page Routes ───────────────────────────────────────────────
app.get('/',        (req, res) => res.sendFile(path.join(frontendDir, 'customer', 'index.html')));
app.get('/menu',    (req, res) => res.sendFile(path.join(frontendDir, 'customer', 'index.html')));
app.get('/admin',   (req, res) => res.sendFile(path.join(frontendDir, 'admin',    'index.html')));
app.get('/admin/*', (req, res) => res.sendFile(path.join(frontendDir, 'admin',    'index.html')));

// ── 404 ───────────────────────────────────────────────────────
app.use((req, res) => {
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ success: false, message: 'Route not found' });
  }
  res.status(404).sendFile(path.join(frontendDir, 'customer', 'index.html'));
});

// ── Error handler ─────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(err.status || 500).json({ success: false, message: err.message || 'Server error' });
});

// ── Start ─────────────────────────────────────────────────────
server.listen(PORT, () => {
  const base = process.env.BASE_URL || `http://localhost:${PORT}`;
  console.log('');
  console.log('══════════════════════════════════════════');
  console.log(`  🍽️  Hotel QR Menu System — Running!`);
  console.log('══════════════════════════════════════════');
  console.log(`  📱 Customer Menu : ${base}/`);
  console.log(`  🔧 Admin Panel   : ${base}/admin`);
  console.log(`  📷 QR Code       : ${base}/admin  (QR tab)`);
  console.log(`  📁 Uploads dir   : ${uploadsDir}`);
  console.log(`  🔌 Socket.IO     : Enabled`);
  console.log('══════════════════════════════════════════');
  console.log('');
});
