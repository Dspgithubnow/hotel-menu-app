# 🍽️ Hotel QR Menu System

A real-time digital menu system for hotels and restaurants. Customers scan a QR code to browse the menu on their phone. Admins manage everything — dishes, categories, hotel info, and branding — through a dedicated panel that pushes live updates instantly via WebSockets.

---

## 📋 Table of Contents

- [Features](#features)
- [Project Structure](#project-structure)
- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Configuration](#configuration)
- [Running the App](#running-the-app)
- [Seeding Sample Data](#seeding-sample-data)
- [Accessing the App](#accessing-the-app)
- [Admin Panel Guide](#admin-panel-guide)
- [Customer Panel Layout](#customer-panel-layout)
- [API Endpoints](#api-endpoints)
- [Environment Variables](#environment-variables)
- [Deployment](#deployment)
- [Troubleshooting](#troubleshooting)

---

## ✨ Features

- **Customer Menu Page** — Clean dark-themed menu with category navigation, dish search, and 3D flip card animations
- **Admin Panel** — Full dashboard to manage dishes, categories, and hotel settings with live preview
- **Real-Time Updates** — Menu and settings changes reflect instantly on the customer page via Socket.IO (no refresh needed)
- **Hotel Branding** — Upload logo, set accent colour, hotel name, tagline, and welcome message — all shown at the top of the customer page
- **Hotel Details at Bottom** — Phone, email, address, opening hours, and WiFi info displayed neatly at the bottom of the customer page
- **Dish Management** — Add/edit/delete dishes with images, badges, tags, prep time, calories, and allergen info
- **Category Management** — Custom categories with emoji icons and ordering
- **QR Code Generator** — Built-in QR code for the customer menu URL
- **Image Uploads** — Upload dish photos and hotel logo (up to 5 MB)
- **Rate Limiting** — Login endpoint protected against brute-force attacks
- **JWT Authentication** — Secure token-based admin login

---

## 📁 Project Structure

```
dj_modified/
├── .env                        # Environment variables (edit before running)
├── package.json                # Dependencies and npm scripts
├── frontend/
│   ├── customer/
│   │   └── index.html          # Customer-facing menu page
│   └── admin/
│       └── index.html          # Admin dashboard
└── files/
    ├── server.js               # Express server + Socket.IO setup
    ├── seed.js                 # Optional: seeds sample menu data
    ├── config/
    │   └── database.js         # MongoDB connection
    ├── models/
    │   ├── Admin.js            # Admin user model
    │   ├── HotelSettings.js    # Hotel branding/info model
    │   ├── Category.js         # Menu category model
    │   └── MenuItem.js         # Dish/menu item model
    └── routes/
        ├── auth.js             # Login / token routes
        ├── menu.js             # Menu item CRUD + image upload
        ├── categories.js       # Category CRUD
        ├── settings.js         # Hotel settings + logo upload
        └── uploads/            # Uploaded images stored here (auto-created)
```

---

## ✅ Prerequisites

Make sure you have the following installed before proceeding:

| Requirement | Minimum Version | Check Command |
|---|---|---|
| Node.js | 18.0.0+ | `node --version` |
| npm | 8.0.0+ | `npm --version` |
| MongoDB | 5.0+ (local) or Atlas | `mongod --version` |

> **MongoDB Atlas (cloud)** can be used instead of a local MongoDB installation — see [Configuration](#configuration).

---

## 🚀 Installation

### 1. Extract the project

Unzip the provided file and navigate into the folder:

```bash
unzip dj_fixed_updated.zip
cd dj_modified
```

### 2. Install dependencies

```bash
npm install
```

This installs all required packages including Express, Mongoose, Socket.IO, JWT, Multer, and others listed in `package.json`.

---

## ⚙️ Configuration

Before running the app, open the `.env` file and update the values to match your environment:

```bash
# Open in any text editor
nano .env
```

**Key values to update:**

```env
# Server
PORT=3000
NODE_ENV=development
BASE_URL=http://localhost:3000

# MongoDB — choose one:
# Local MongoDB:
MONGODB_URI=mongodb://localhost:27017/hotel-qr-menu

# MongoDB Atlas (cloud):
# MONGODB_URI=mongodb+srv://YOUR_USERNAME:YOUR_PASSWORD@your-cluster.mongodb.net/hotel-qr-menu

# JWT secret — CHANGE THIS before going live
JWT_SECRET=your-super-secret-key-change-in-production

# Admin credentials — created automatically on first run
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123

# Hotel name used as default
APP_NAME=Grand Palace Hotel
```

> ⚠️ **Security Note:** Always change `JWT_SECRET` and `ADMIN_PASSWORD` before deploying to a live server.

---

## ▶️ Running the App

### Development mode

```bash
npm run dev
```

### Production mode

```bash
npm start
```

Both commands start the server using `node files/server.js`. You should see output like:

```
══════════════════════════════════════════
  🍽️  Hotel QR Menu System — Running!
══════════════════════════════════════════
  📱 Customer Menu : http://localhost:3000/
  🔧 Admin Panel   : http://localhost:3000/admin
  📷 QR Code       : http://localhost:3000/admin  (QR tab)
  📁 Uploads dir   : .../files/routes/uploads
  🔌 Socket.IO     : Enabled
══════════════════════════════════════════
```

---

## 🌱 Seeding Sample Data

To populate the database with sample categories, dishes, and hotel settings for testing:

```bash
npm run seed
```

> ⚠️ **Warning:** The seed command **deletes all existing categories and menu items** before inserting fresh sample data. It will not delete your admin account if one already exists.

After seeding, restart the server:

```bash
npm start
```

---

## 🌐 Accessing the App

| Page | URL |
|---|---|
| Customer Menu | `http://localhost:3000/` |
| Customer Menu (alias) | `http://localhost:3000/menu` |
| Admin Panel | `http://localhost:3000/admin` |

**Default admin credentials** (set in `.env`):

```
Username: admin
Password: admin123
```

Change these in `.env` before going live, or update them via the Admin Panel after first login.

---

## 🔧 Admin Panel Guide

Log in at `/admin` with your credentials. The panel has the following sections:

### Dashboard
Overview of total dishes, categories, and availability status.

### Menu Items
- Add new dishes with name, price, description, category, image, badge, tags, prep time, calories, and allergens
- Toggle availability on/off in real time
- Edit or delete any dish

### Categories
- Create and manage categories with custom emoji icons
- Reorder categories — the order reflects in the customer menu navigation

### Hotel Settings
All changes here update the **customer page instantly** without a page refresh.

| Setting | Where it appears |
|---|---|
| Hotel Name | Top of customer page (large heading) |
| Tagline | Below hotel name |
| Welcome Message | Italic quote below tagline |
| Logo | Circular image above hotel name |
| Accent Colour | Highlight colour throughout the page |
| Phone / Email / Address | **Bottom** of customer page (Hotel Information section) |
| Opening Hours | **Bottom** of customer page |
| WiFi Network & Password | **Bottom** of customer page |
| Currency | Dish prices throughout |

### QR Code
Generates a scannable QR code pointing to the customer menu URL. Download and print it for tables.

---

## 📱 Customer Panel Layout

The customer page is structured as follows:

```
┌─────────────────────────────────┐
│         [Admin] button          │  ← top-right corner
│                                 │
│          Hotel Logo             │
│         Hotel Name              │  ← always visible at top
│          Tagline                │
│      "Welcome Message"          │
├─────────────────────────────────┤
│        🔍 Search bar            │
├─────────────────────────────────┤
│   All │ Starters │ Mains │ ...  │  ← sticky category nav
├─────────────────────────────────┤
│                                 │
│         Menu Items              │
│       (cards with flip          │
│        3D animation)            │
│                                 │
├─────────────────────────────────┤
│   ── Hotel Information ──       │
│  🕐 Hours  📞 Phone  📧 Email   │  ← hotel details at bottom
│  📍 Address   WiFi: Name·Pass   │
├─────────────────────────────────┤
│     Grand Palace Hotel          │
│  ✦ Thank you for dining ✦       │
└─────────────────────────────────┘
```

---

## 🔌 API Endpoints

All API routes are prefixed with `/api`.

### Auth
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| POST | `/api/auth/login` | Admin login, returns JWT token | No |
| GET | `/api/auth/me` | Get current admin info | Yes |

### Menu Items
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/api/menu` | Get all menu items | No |
| GET | `/api/menu/:id` | Get single item | No |
| POST | `/api/menu` | Create item (with optional image) | Yes |
| PUT | `/api/menu/:id` | Update item | Yes |
| DELETE | `/api/menu/:id` | Delete item | Yes |

### Categories
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/api/categories` | Get all categories | No |
| POST | `/api/categories` | Create category | Yes |
| PUT | `/api/categories/:id` | Update category | Yes |
| DELETE | `/api/categories/:id` | Delete category | Yes |

### Settings
| Method | Endpoint | Description | Auth |
|---|---|---|---|
| GET | `/api/settings` | Get hotel settings | No |
| PUT | `/api/settings` | Update settings (with optional logo) | Yes |

### Debug
| Method | Endpoint | Description |
|---|---|---|
| GET | `/debug/uploads` | Lists all uploaded files (dev use only) |

> **Auth header format:** `Authorization: Bearer <token>`

---

## 🔐 Environment Variables

Full reference for `.env`:

| Variable | Required | Default | Description |
|---|---|---|---|
| `PORT` | No | `3000` | Port the server listens on |
| `NODE_ENV` | No | `development` | `development` or `production` |
| `BASE_URL` | No | `http://localhost:3000` | Full URL used for QR code generation |
| `MONGODB_URI` | Yes | local URI | MongoDB connection string |
| `JWT_SECRET` | Yes | (change this!) | Secret key for signing JWT tokens |
| `ADMIN_USERNAME` | No | `admin` | Auto-created admin username on first run |
| `ADMIN_PASSWORD` | No | `admin123` | Auto-created admin password on first run |
| `APP_NAME` | No | `Grand Palace Hotel` | Default hotel name in DB on first run |

---

## 🌍 Deployment

### Using a cloud server (e.g. DigitalOcean, AWS EC2)

1. Copy the project to your server
2. Install Node.js 18+ and MongoDB (or use MongoDB Atlas)
3. Update `.env`:
   - Set `NODE_ENV=production`
   - Set `BASE_URL` to your real domain (e.g. `https://menu.myhotel.com`)
   - Use a strong `JWT_SECRET`
   - Point `MONGODB_URI` to your Atlas or remote MongoDB
4. Install dependencies and start:

```bash
npm install
npm start
```

### Using PM2 (recommended for production)

PM2 keeps the server running after crashes and on reboot:

```bash
# Install PM2 globally
npm install -g pm2

# Start the app
pm2 start files/server.js --name hotel-menu

# Save process list and enable auto-start on reboot
pm2 save
pm2 startup
```

Useful PM2 commands:

```bash
pm2 status          # Check app status
pm2 logs hotel-menu # View live logs
pm2 restart hotel-menu
pm2 stop hotel-menu
```

### Reverse proxy with Nginx (optional)

To serve on port 80/443, add a Nginx site config:

```nginx
server {
    listen 80;
    server_name menu.myhotel.com;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

---

## 🛠️ Troubleshooting

### Server won't start — `ECONNREFUSED` MongoDB error
MongoDB is not running. Start it:
```bash
# macOS (Homebrew)
brew services start mongodb-community

# Linux (systemd)
sudo systemctl start mongod

# Or use MongoDB Atlas and update MONGODB_URI in .env
```

### Port already in use — `EADDRINUSE`
Change the port in `.env`:
```env
PORT=3001
```

### Images not showing after upload
The uploads folder is auto-created at `files/routes/uploads/`. Check it exists and has correct permissions:
```bash
ls files/routes/uploads/
chmod 755 files/routes/uploads/
```

### Admin login fails with correct credentials
On first run, admin credentials are created from `.env`. If you changed `.env` after the first run, the old credentials are already saved in MongoDB. Either:
- Drop the `admins` collection in MongoDB and restart
- Or reset via the admin panel if logged in

### Real-time updates not working
Socket.IO requires WebSocket support. If behind a proxy, ensure the Nginx config includes the `Upgrade` headers shown above.

### `npm install` fails
Make sure you are using Node.js 18 or higher:
```bash
node --version   # Should be v18.x.x or above
```

---

## 📦 Dependencies

| Package | Version | Purpose |
|---|---|---|
| express | ^4.18.2 | Web server and routing |
| mongoose | ^8.0.3 | MongoDB object modeling |
| socket.io | ^4.8.3 | Real-time WebSocket updates |
| jsonwebtoken | ^9.0.2 | JWT authentication |
| bcryptjs | ^2.4.3 | Password hashing |
| multer | ^1.4.5-lts.1 | File/image uploads |
| dotenv | ^16.3.1 | Environment variable loading |
| helmet | ^7.1.0 | HTTP security headers |
| cors | ^2.8.5 | Cross-origin resource sharing |
| morgan | ^1.10.0 | HTTP request logging |
| express-rate-limit | ^7.1.5 | Login brute-force protection |

---

## 📄 License

This project is provided for private use. All rights reserved.
