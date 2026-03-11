const express = require('express');
const multer  = require('multer');
const path    = require('path');
const fs      = require('fs');
const HotelSettings = require('../models/HotelSettings');

const router = express.Router();

// Multer for logo uploads — same uploads folder as menu images
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, 'uploads');
    if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, 'logo-' + unique + path.extname(file.originalname));
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (/jpeg|jpg|png|gif|webp/.test(path.extname(file.originalname).toLowerCase())) cb(null, true);
    else cb(new Error('Only image files allowed'));
  }
});

// GET /api/settings  (public)
router.get('/', async (req, res) => {
  try {
    let settings = await HotelSettings.findOne();
    if (!settings) {
      settings = await HotelSettings.create({
        hotelName: 'Grand Palace Hotel',
        tagline:   'Fine Dining Experience'
      });
    }
    res.json({ success: true, data: settings });
  } catch (err) {
    console.error('Get settings error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// PUT /api/settings  (admin — handles logo file upload)
router.put('/', upload.single('logo'), async (req, res) => {
  try {
    const {
      hotelName, tagline, accentColor, currency, currencyPosition,
      openHours, phone, email, address, wifi, welcomeMessage
    } = req.body;

    let settings = await HotelSettings.findOne();
    if (!settings) settings = new HotelSettings();

    if (hotelName)                     settings.hotelName        = hotelName;
    if (tagline        !== undefined)  settings.tagline          = tagline;
    if (welcomeMessage !== undefined)  settings.welcomeMessage   = welcomeMessage;
    if (accentColor)                   settings.accentColor      = accentColor;
    if (currency)                      settings.currency         = currency;
    if (currencyPosition)              settings.currencyPosition = currencyPosition;
    if (openHours      !== undefined)  settings.openHours        = openHours;
    if (phone          !== undefined)  settings.phone            = phone;
    if (email          !== undefined)  settings.email            = email;
    if (address        !== undefined)  settings.address          = address;

    // wifi arrives as JSON string from FormData — parse into {network, password}
    if (wifi !== undefined) {
      if (typeof wifi === 'string') {
        try { settings.wifi = JSON.parse(wifi); }
        catch { settings.wifi = { network: wifi, password: '' }; }
      } else {
        settings.wifi = wifi;
      }
    }

    // Logo — uploaded file takes priority; if no new file, keep existing
    if (req.file) {
      // Delete old logo file if it was a local upload
      if (settings.logo && settings.logo.startsWith('/uploads/')) {
        const oldPath = path.join(__dirname, 'uploads', path.basename(settings.logo));
        if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
      }
      settings.logo = '/uploads/' + req.file.filename;
    }

    settings.updatedAt = new Date();
    await settings.save();

    // Emit plain object (not Mongoose doc) so all fields serialize correctly
    const io = req.app.get('io');
    if (io) {
      io.emit('settingsUpdated', settings.toObject());
      console.log('settingsUpdated emitted via WebSocket');
    }

    res.json({ success: true, data: settings });
  } catch (err) {
    console.error('Update settings error:', err);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
