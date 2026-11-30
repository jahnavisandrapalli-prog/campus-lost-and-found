const express = require('express');
const Item = require('../models/Item');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Get all items with search & filters
router.get('/', async (req, res) => {
  try {
    const { search, category, location, type, status } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    if (category) query.category = category;
    if (location) query.location = { $regex: location, $options: 'i' };
    if (type) query.type = type;
    if (status) query.status = status;

    const items = await Item.find(query)
      .populate('reportedBy', 'name email')
      .sort({ createdAt: -1 });

    res.json(items);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching items', error: err.message });
  }
});

// Get logged-in user's items
router.get('/my', protect, async (req, res) => {
  try {
    const items = await Item.find({ reportedBy: req.user.id }).sort({ createdAt: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching your items', error: err.message });
  }
});

// Create new lost/found report
router.post('/', protect, async (req, res) => {
  try {
    const { title, category, description, location, date, type, imageUrl } = req.body;
    if (!title || !category || !description || !location || !date || !type) {
      return res.status(400).json({ message: 'All required fields must be filled' });
    }

    const newItem = await Item.create({
      title,
      category,
      description,
      location,
      date,
      type,
      imageUrl: imageUrl || '',
      reportedBy: req.user.id
    });

    res.status(201).json(newItem);
  } catch (err) {
    res.status(400).json({ message: 'Invalid item data', error: err.message });
  }
});

// Update item status (Owner or Admin)
router.patch('/:id', protect, async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });

    if (item.reportedBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this item' });
    }

    if (req.body.status) item.status = req.body.status;
    if (req.body.title) item.title = req.body.title;
    await item.save();

    res.json(item);
  } catch (err) {
    res.status(500).json({ message: 'Error updating item', error: err.message });
  }
});

// Delete item (Owner or Admin)
router.delete('/:id', protect, async (req, res) => {
  try {
    const item = await Item.findById(req.params.id);
    if (!item) return res.status(404).json({ message: 'Item not found' });

    if (item.reportedBy.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this item' });
    }

    await item.deleteOne();
    res.json({ message: 'Item deleted successfully' });
  } catch (err) {
    res.status(500).json({ message: 'Error deleting item', error: err.message });
  }
});

module.exports = router;
