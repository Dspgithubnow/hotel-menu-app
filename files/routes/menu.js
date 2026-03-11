const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const MenuItem = require('../models/MenuItem');

const router = express.Router();

// Configure multer for image uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ 
  storage: storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
  fileFilter: function (req, file, cb) {
    const allowedTypes = /jpeg|jpg|png|gif|webp/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    if (extname && mimetype) {
      return cb(null, true);
    } else {
      cb(new Error('Only image files are allowed!'));
    }
  }
});

// Get all menu items (public)
router.get('/', async (req, res) => {
  try {
    const { category, search } = req.query;
    
    let query = { isAvailable: true };
    
    if (category) {
      query.category = category;
    }
    
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    const items = await MenuItem.find(query)
      .populate('category', 'name icon')
      .sort({ order: 1, createdAt: -1 });

    res.json({
      success: true,
      data: items
    });
  } catch (error) {
    console.error('Get menu error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get all menu items including unavailable (admin)
router.get('/admin', async (req, res) => {
  try {
    const items = await MenuItem.find()
      .populate('category', 'name icon')
      .sort({ order: 1, createdAt: -1 });

    res.json({
      success: true,
      data: items
    });
  } catch (error) {
    console.error('Get admin menu error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Get single menu item
router.get('/:id', async (req, res) => {
  try {
    const item = await MenuItem.findById(req.params.id)
      .populate('category', 'name icon');

    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    res.json({
      success: true,
      data: item
    });
  } catch (error) {
    console.error('Get menu item error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Create menu item
router.post('/', upload.single('image'), async (req, res) => {
  try {
    const { name, description, price, category, badge, tags, prepTime, calories, allergens, isAvailable, order } = req.body;

    if (!name || !price) {
      return res.status(400).json({ success: false, message: 'Name and price are required' });
    }

    // Handle image path
    let imagePath = req.body.image;
    if (req.file) {
      imagePath = '/uploads/' + req.file.filename;
    }

    // Parse JSON fields if they're strings
    let parsedTags = tags;
    if (typeof tags === 'string') {
      try { parsedTags = JSON.parse(tags); } catch { parsedTags = tags.split(',').map(t => t.trim()).filter(Boolean); }
    }

    let parsedAllergens = allergens;
    if (typeof allergens === 'string') {
      try { parsedAllergens = JSON.parse(allergens); } catch { parsedAllergens = allergens.split(',').map(t => t.trim()).filter(Boolean); }
    }

    // Default isAvailable to true if not explicitly set to false
    const itemAvailable = isAvailable === 'false' || isAvailable === false ? false : true;

    const item = new MenuItem({
      name,
      description,
      price: parseFloat(price),
      category,
      image: imagePath,
      badge,
      tags: parsedTags,
      prepTime: prepTime ? parseInt(prepTime) : undefined,
      calories: calories ? parseInt(calories) : undefined,
      allergens: parsedAllergens,
      isAvailable: itemAvailable,
      order: order ? parseInt(order) : 0
    });

    await item.save();
    await item.populate('category', 'name icon');

    // Emit real-time event to all connected clients
    const io = req.app.get('io');
    if (io) io.emit('menuUpdated', { action: 'created', item });

    res.status(201).json({
      success: true,
      data: item
    });
  } catch (error) {
    console.error('Create menu item error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Update menu item
router.put('/:id', upload.single('image'), async (req, res) => {
  try {
    const { name, description, price, category, badge, tags, prepTime, calories, allergens, isAvailable, order } = req.body;

    const item = await MenuItem.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    // Handle image - use new uploaded file or keep existing
    if (req.file) {
      // FIX: Delete old image using correct absolute path
      if (item.image && item.image.startsWith('/uploads/')) {
        const oldFilename = path.basename(item.image);
        const oldPath = path.join(__dirname, 'uploads', oldFilename);
        if (fs.existsSync(oldPath)) {
          fs.unlinkSync(oldPath);
        }
      }
      item.image = '/uploads/' + req.file.filename;
    } else if (req.body.image !== undefined) {
      item.image = req.body.image;
    }

    // Parse JSON fields if they're strings
    let parsedTags = tags;
    if (typeof tags === 'string') {
      try { parsedTags = JSON.parse(tags); } catch { parsedTags = tags.split(',').map(t => t.trim()).filter(Boolean); }
    }

    let parsedAllergens = allergens;
    if (typeof allergens === 'string') {
      try { parsedAllergens = JSON.parse(allergens); } catch { parsedAllergens = allergens.split(',').map(t => t.trim()).filter(Boolean); }
    }

    if (name) item.name = name;
    if (description !== undefined) item.description = description;
    if (price) item.price = parseFloat(price);
    if (category) item.category = category;
    if (badge !== undefined) item.badge = badge;
    if (tags) item.tags = parsedTags;
    if (prepTime !== undefined) item.prepTime = prepTime ? parseInt(prepTime) : undefined;
    if (calories !== undefined) item.calories = calories ? parseInt(calories) : undefined;
    if (allergens) item.allergens = parsedAllergens;
    if (isAvailable !== undefined) item.isAvailable = isAvailable === 'true' || isAvailable === true;
    if (order !== undefined) item.order = order ? parseInt(order) : 0;
    item.updatedAt = new Date();

    await item.save();
    await item.populate('category', 'name icon');

    // Emit real-time event to all connected clients
    const io = req.app.get('io');
    if (io) io.emit('menuUpdated', { action: 'updated', item });

    res.json({
      success: true,
      data: item
    });
  } catch (error) {
    console.error('Update menu item error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Toggle availability
router.patch('/:id/availability', async (req, res) => {
  try {
    const item = await MenuItem.findById(req.params.id);

    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    item.isAvailable = !item.isAvailable;
    item.updatedAt = new Date();
    await item.save();

    // Emit real-time event to all connected clients
    const io = req.app.get('io');
    if (io) io.emit('menuUpdated', { action: 'availability', item });

    res.json({
      success: true,
      data: item
    });
  } catch (error) {
    console.error('Toggle availability error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

// Delete menu item
router.delete('/:id', async (req, res) => {
  try {
    const item = await MenuItem.findByIdAndDelete(req.params.id);

    if (!item) {
      return res.status(404).json({ success: false, message: 'Item not found' });
    }

    // FIX: Also delete associated image file on delete
    if (item.image && item.image.startsWith('/uploads/')) {
      const oldFilename = path.basename(item.image);
      const oldPath = path.join(__dirname, 'uploads', oldFilename);
      if (fs.existsSync(oldPath)) {
        fs.unlinkSync(oldPath);
      }
    }

    // Emit real-time event to all connected clients
    const io = req.app.get('io');
    if (io) io.emit('menuUpdated', { action: 'deleted', itemId: req.params.id });

    res.json({
      success: true,
      message: 'Item deleted successfully'
    });
  } catch (error) {
    console.error('Delete menu item error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
});

module.exports = router;
