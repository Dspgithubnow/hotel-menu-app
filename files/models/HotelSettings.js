const mongoose = require('mongoose');

const hotelSettingsSchema = new mongoose.Schema({
  hotelName: {
    type: String,
    default: 'Grand Palace Hotel'
  },
  tagline: {
    type: String,
    default: 'Fine Dining Experience'
  },
  logo: String,
  accentColor: {
    type: String,
    default: '#d4a853'
  },
  currency: {
    type: String,
    default: '$'
  },
  currencyPosition: {
    type: String,
    enum: ['before', 'after'],
    default: 'before'
  },
  openHours: String,
  phone: String,
  email: String,
  address: String,
  wifi: {
    network: String,
    password: String
  },
  welcomeMessage: String,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('HotelSettings', hotelSettingsSchema);

