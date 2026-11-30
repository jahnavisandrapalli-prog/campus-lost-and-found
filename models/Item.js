const mongoose = require('mongoose');

const itemSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true },
  category: { 
    type: String, 
    required: true, 
    enum: ['Electronics', 'ID Cards & Wallets', 'Books & Notes', 'Accessories', 'Clothing', 'Other'] 
  },
  description: { type: String, required: true },
  location: { type: String, required: true, trim: true },
  date: { type: Date, required: true },
  type: { type: String, enum: ['lost', 'found'], required: true },
  status: { type: String, enum: ['open', 'resolved'], default: 'open' },
  imageUrl: { type: String, default: '' },
  reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true });

module.exports = mongoose.model('Item', itemSchema);
