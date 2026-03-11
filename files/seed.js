require('dotenv').config();
const mongoose = require('mongoose');

const connectDB = async () => {
  const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/hotel-qr-menu';
  await mongoose.connect(MONGODB_URI);
  console.log('Connected to MongoDB');
};

const seedData = async () => {
  await connectDB();

  // Dynamic requires after connection
  const Category = require('./models/Category');
  const MenuItem = require('./models/MenuItem');
  const Admin = require('./models/Admin');
  const HotelSettings = require('./models/HotelSettings');

  // Clear existing
  await Category.deleteMany({});
  await MenuItem.deleteMany({});

  // Create admin if not exists
  const adminCount = await Admin.countDocuments();
  if (adminCount === 0) {
    await Admin.create({
      username: process.env.ADMIN_USERNAME || 'admin',
      password: process.env.ADMIN_PASSWORD || 'admin123',
    });
    console.log(`👤 Admin created: ${process.env.ADMIN_USERNAME || 'admin'} / ${process.env.ADMIN_PASSWORD || 'admin123'}`);
  }

  // Hotel settings
  // FIX: Clear and recreate settings so seed always produces a clean state
  await HotelSettings.deleteMany({});
  await HotelSettings.create({
    hotelName: 'Grand Palace Hotel',
    tagline: 'Where Every Meal Is a Celebration',
    currency: '$',
    currencyPosition: 'before',
    accentColor: '#d4a853',
    openHours: '7:00 AM – 11:00 PM',
    phone: '+1 (555) 123-4567',
    // FIX: wifi must be an object {network, password}, not a plain string
    wifi: {
      network: 'GrandPalace_Guest',
      password: '12345678'
    },
    welcomeMessage: 'Welcome to Grand Palace. Please enjoy our curated menu.',
  });

  // Categories
  // FIX: Use 'sortOrder' (correct model field name) instead of 'order'
  // FIX: Removed 'color' field — it does not exist in the Category schema
  const categories = await Category.insertMany([
    { name: 'Breakfast',    icon: '🥐', sortOrder: 1 },
    { name: 'Starters',     icon: '🥗', sortOrder: 2 },
    { name: 'Main Course',  icon: '🍽️', sortOrder: 3 },
    { name: 'Grills',       icon: '🔥', sortOrder: 4 },
    { name: 'Pasta & Rice', icon: '🍝', sortOrder: 5 },
    { name: 'Desserts',     icon: '🍰', sortOrder: 6 },
    { name: 'Beverages',    icon: '🥤', sortOrder: 7 },
  ]);

  const [breakfast, starters, mainCourse, grills, pastaRice, desserts, beverages] = categories;

  // Menu items
  await MenuItem.insertMany([
    // Breakfast
    { name: 'Continental Breakfast', description: 'Freshly baked croissants, assorted jams, butter, orange juice, and your choice of tea or coffee.', price: 18.00, category: breakfast._id, badge: 'popular', prepTime: 10, isAvailable: true, tags: ['vegetarian'], order: 1 },
    { name: 'American Breakfast', description: 'Two eggs any style, crispy bacon, sausage links, hash browns, toast, and fresh orange juice.', price: 22.00, category: breakfast._id, prepTime: 15, isAvailable: true, order: 2 },
    { name: 'Eggs Benedict', description: 'Toasted English muffin topped with Canadian bacon, poached eggs, and silky hollandaise sauce.', price: 19.50, category: breakfast._id, prepTime: 15, isAvailable: true, order: 3 },
    { name: 'Açaí Bowl', description: 'Blended açaí topped with granola, fresh berries, banana, coconut flakes, and a drizzle of honey.', price: 16.00, category: breakfast._id, badge: 'healthy', prepTime: 5, isAvailable: true, tags: ['vegan', 'gluten-free'], order: 4 },

    // Starters
    { name: 'Burrata Caprese', description: 'Creamy burrata with heirloom tomatoes, fresh basil, extra virgin olive oil, and aged balsamic glaze.', price: 17.00, category: starters._id, badge: 'chef special', prepTime: 8, isAvailable: true, tags: ['vegetarian'], order: 1 },
    { name: 'Tuna Tartare', description: 'Sushi-grade tuna with avocado, sesame oil, soy, ginger, crispy wonton chips, and micro greens.', price: 21.00, category: starters._id, prepTime: 10, isAvailable: true, order: 2 },
    { name: 'French Onion Soup', description: 'Slow-cooked caramelized onion soup topped with a crouton and bubbling Gruyère cheese crust.', price: 13.00, category: starters._id, prepTime: 10, isAvailable: true, tags: ['vegetarian'], order: 3 },
    { name: 'Shrimp Cocktail', description: 'Chilled jumbo shrimp served with house cocktail sauce, lemon wedges, and fresh horseradish.', price: 19.00, category: starters._id, prepTime: 5, isAvailable: true, order: 4 },

    // Main Course
    { name: 'Pan-Seared Salmon', description: 'Atlantic salmon fillet, lemon-caper beurre blanc, asparagus, and herbed baby potatoes.', price: 34.00, category: mainCourse._id, badge: 'chef special', prepTime: 20, isAvailable: true, tags: ['gluten-free'], order: 1 },
    { name: 'Chicken Marsala', description: 'Golden pan-fried chicken breast in a rich Marsala wine and mushroom sauce with mashed potatoes.', price: 29.00, category: mainCourse._id, prepTime: 20, isAvailable: true, order: 2 },
    { name: 'Mushroom Risotto', description: 'Arborio rice slow-cooked with wild mushrooms, white wine, shallots, Parmesan, and fresh truffle oil.', price: 26.00, category: mainCourse._id, prepTime: 25, isAvailable: true, tags: ['vegetarian', 'gluten-free'], order: 3 },
    { name: 'Lobster Thermidor', description: 'Half lobster filled with a rich cognac cream sauce, gratinéed with Gruyère. Served with fries and salad.', price: 68.00, category: mainCourse._id, badge: 'premium', prepTime: 30, isAvailable: true, order: 4 },

    // Grills
    { name: 'Wagyu Ribeye 200g', description: 'A5 Wagyu ribeye, perfectly aged and grilled to your preference. Served with truffle fries and red wine jus.', price: 89.00, category: grills._id, badge: 'premium', prepTime: 25, isAvailable: true, tags: ['gluten-free'], order: 1 },
    { name: 'NY Strip 300g', description: 'USDA Prime strip steak grilled over charcoal. Served with roasted garlic butter, fries, and seasonal vegetables.', price: 52.00, category: grills._id, prepTime: 25, isAvailable: true, tags: ['gluten-free'], order: 2 },
    { name: 'Mixed Grill Platter', description: 'A feast of chicken skewers, lamb chops, beef kofta, and grilled vegetables. Served with pita and three dipping sauces.', price: 46.00, category: grills._id, badge: 'popular', prepTime: 30, isAvailable: true, order: 3 },
    { name: 'Grilled Sea Bass', description: 'Whole sea bass butterflied and grilled with olive oil, lemon, capers, and fresh herbs. Served with couscous.', price: 38.00, category: grills._id, prepTime: 25, isAvailable: true, tags: ['gluten-free'], order: 4 },

    // Pasta & Rice
    { name: 'Spaghetti Carbonara', description: 'Authentic Roman recipe — spaghetti with guanciale, eggs, Pecorino Romano, and cracked black pepper.', price: 23.00, category: pastaRice._id, prepTime: 15, isAvailable: true, order: 1 },
    { name: 'Seafood Linguine', description: 'Linguine with tiger prawns, mussels, clams, squid, cherry tomatoes, white wine, and fresh parsley.', price: 31.00, category: pastaRice._id, badge: 'popular', prepTime: 18, isAvailable: true, order: 2 },
    { name: 'Chicken Biryani', description: 'Fragrant basmati rice layered with spiced chicken, caramelized onions, saffron, and served with raita.', price: 24.00, category: pastaRice._id, prepTime: 20, isAvailable: true, order: 3 },
    { name: 'Penne Arrabiata', description: 'Penne pasta in a spicy San Marzano tomato sauce with garlic, chili, and fresh basil. Classic Italian.', price: 19.00, category: pastaRice._id, prepTime: 12, isAvailable: true, tags: ['vegetarian', 'vegan'], order: 4 },

    // Desserts
    { name: 'Chocolate Fondant', description: 'Warm dark chocolate lava cake with a molten center. Served with vanilla bean ice cream and raspberry coulis.', price: 14.00, category: desserts._id, badge: 'popular', prepTime: 12, isAvailable: true, tags: ['vegetarian'], order: 1 },
    { name: 'Crème Brûlée', description: 'Classic French vanilla custard with a perfectly caramelized sugar crust. Served with fresh berries.', price: 12.00, category: desserts._id, prepTime: 5, isAvailable: true, tags: ['vegetarian', 'gluten-free'], order: 2 },
    { name: 'Tiramisu', description: 'Traditional Italian dessert — ladyfingers soaked in espresso, layered with mascarpone cream and dusted with cocoa.', price: 13.00, category: desserts._id, prepTime: 5, isAvailable: true, tags: ['vegetarian'], order: 3 },
    { name: 'Mango Panna Cotta', description: 'Silky coconut panna cotta topped with fresh mango coulis and toasted coconut flakes.', price: 11.00, category: desserts._id, prepTime: 5, isAvailable: true, tags: ['vegetarian', 'gluten-free'], order: 4 },

    // Beverages
    { name: 'Fresh Juice', description: 'Freshly squeezed orange, apple, watermelon, or pineapple juice. Rich in vitamins and served chilled.', price: 7.00, category: beverages._id, prepTime: 3, isAvailable: true, tags: ['vegan', 'gluten-free'], order: 1 },
    { name: 'Artisan Coffee', description: 'Single-origin specialty coffee — choose from espresso, cappuccino, flat white, cold brew, or pour-over.', price: 6.00, category: beverages._id, badge: 'popular', prepTime: 5, isAvailable: true, tags: ['vegan'], order: 2 },
    { name: 'Mocktail Selection', description: 'Chef-crafted alcohol-free cocktails: Virgin Mojito, Sunrise Fizz, Berry Smash, or Cucumber Cooler.', price: 9.00, category: beverages._id, prepTime: 5, isAvailable: true, tags: ['vegan'], order: 3 },
    { name: 'Premium Tea', description: 'Curated loose-leaf teas served in individual pots: Earl Grey, Jasmine Green, Chamomile, or Masala Chai.', price: 5.50, category: beverages._id, prepTime: 5, isAvailable: true, tags: ['vegan', 'gluten-free'], order: 4 },
  ]);

  console.log('✅ Seed data inserted successfully!');
  console.log(`   → ${categories.length} categories`);
  console.log(`   → 28 menu items`);
  console.log('');
  console.log('🚀 You can now run: npm start');
  console.log('   Customer Menu : http://localhost:3000');
  console.log('   Admin Panel   : http://localhost:3000/admin');
  console.log('   Login         : admin / admin123');

  process.exit(0);
};

seedData().catch(err => {
  console.error(err);
  process.exit(1);
});
