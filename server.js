require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');

const authRoutes = require('./routes/authRoutes');
const itemRoutes = require('./routes/itemRoutes');
const claimRoutes = require('./routes/claimRoutes');
const notificationRoutes = require('./routes/notificationRoutes');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/claims', claimRoutes);
app.use('/api/notifications', notificationRoutes);

// Admin Stats Endpoint
const Item = require('./models/Item');
const Claim = require('./models/Claim');
const User = require('./models/User');
const { protect, adminOnly } = require('./middleware/authMiddleware');

app.get('/api/admin/stats', protect, adminOnly, async (req, res) => {
  try {
    const totalItems = await Item.countDocuments();
    const openItems = await Item.countDocuments({ status: 'open' });
    const resolvedItems = await Item.countDocuments({ status: 'resolved' });
    const pendingClaims = await Claim.countDocuments({ status: 'pending' });
    const totalUsers = await User.countDocuments();
    res.json({ totalItems, openItems, resolvedItems, pendingClaims, totalUsers });
  } catch (err) {
    res.status(500).json({ message: 'Error loading admin stats' });
  }
});

// Connect to MongoDB & Start Server
const PORT = process.env.PORT || 5000;
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  })
  .catch(err => console.error('MongoDB connection error:', err));
