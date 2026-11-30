const express = require('express');
const Claim = require('../models/Claim');
const Item = require('../models/Item');
const Notification = require('../models/Notification');
const { protect, adminOnly } = require('../middleware/authMiddleware');

const router = express.Router();

// Submit a claim on an item
router.post('/', protect, async (req, res) => {
  try {
    const { itemId, proofDescription } = req.body;
    if (!itemId || !proofDescription) {
      return res.status(400).json({ message: 'Item ID and proof description are required' });
    }

    const item = await Item.findById(itemId);
    if (!item) return res.status(404).json({ message: 'Item not found' });

    if (item.reportedBy.toString() === req.user.id) {
      return res.status(400).json({ message: 'You cannot claim your own reported item' });
    }

    const claim = await Claim.create({
      item: itemId,
      claimant: req.user.id,
      proofDescription
    });

    // CUSTOM FEATURE: Trigger notification to the item's reporter
    await Notification.create({
      user: item.reportedBy,
      message: `${req.user.name} submitted a claim on your item: "${item.title}".`,
      relatedItem: item._id
    });

    res.status(201).json(claim);
  } catch (err) {
    res.status(500).json({ message: 'Error submitting claim', error: err.message });
  }
});

// Get claims submitted by logged-in user
router.get('/my', protect, async (req, res) => {
  try {
    const claims = await Claim.find({ claimant: req.user.id })
      .populate('item', 'title type location status')
      .sort({ createdAt: -1 });
    res.json(claims);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching your claims', error: err.message });
  }
});

// Get claims received on items reported by logged-in user
router.get('/received', protect, async (req, res) => {
  try {
    const myItems = await Item.find({ reportedBy: req.user.id }).select('_id');
    const itemIds = myItems.map(i => i._id);
    const claims = await Claim.find({ item: { $in: itemIds } })
      .populate('item', 'title type status')
      .populate('claimant', 'name email')
      .sort({ createdAt: -1 });
    res.json(claims);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching received claims', error: err.message });
  }
});

// Admin: Get all claims in system
router.get('/all', protect, adminOnly, async (req, res) => {
  try {
    const claims = await Claim.find()
      .populate('item', 'title type location status')
      .populate('claimant', 'name email')
      .sort({ createdAt: -1 });
    res.json(claims);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching all claims', error: err.message });
  }
});

// Approve or Reject a claim (Item Owner or Admin)
router.patch('/:id', protect, async (req, res) => {
  try {
    const { status } = req.body; // 'approved' or 'rejected'
    if (!['approved', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status must be approved or rejected' });
    }

    const claim = await Claim.findById(req.params.id).populate('item');
    if (!claim) return res.status(404).json({ message: 'Claim not found' });

    const isOwner = claim.item.reportedBy.toString() === req.user.id;
    const isAdmin = req.user.role === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({ message: 'Not authorized to review this claim' });
    }

    claim.status = status;
    await claim.save();

    // If approved, mark the item as resolved
    if (status === 'approved') {
      claim.item.status = 'resolved';
      await claim.item.save();
    }

    // CUSTOM FEATURE: Notify the claimant about the decision
    await Notification.create({
      user: claim.claimant,
      message: `Your claim for "${claim.item.title}" has been ${status.toUpperCase()}.`,
      relatedItem: claim.item._id
    });

    res.json(claim);
  } catch (err) {
    res.status(500).json({ message: 'Error updating claim status', error: err.message });
  }
});

module.exports = router;
