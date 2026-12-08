const express = require('express');
const Customer = require('../models/Customer');
const Parcel = require('../models/Parcel');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();

// GET /api/v1/admin/users (Admin only — list all users without password hash)
router.get('/users', authGuard, authorize('admin'), async (req, res, next) => {
  try {
    const users = await Customer.find().select('-password').sort({ createdAt: -1 }).lean();
    return res.status(200).json({
      success: true,
      users,
    });
  } catch (err) {
    return next(err);
  }
});

// PATCH /api/v1/admin/users/:id/role (Admin only — update user role)
router.patch('/users/:id/role', authGuard, authorize('admin'), async (req, res, next) => {
  try {
    const { role } = req.body || {};
    const allowedRoles = ['customer', 'agent', 'admin'];
    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Role must be customer, agent, or admin',
      });
    }

    const user = await Customer.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (err) {
    return next(err);
  }
});

// GET /api/v1/admin/parcels (Admin only — platform-wide parcel overview)
router.get('/parcels', authGuard, authorize('admin'), async (req, res, next) => {
  try {
    const parcels = await Parcel.find()
      .sort({ createdAt: -1 })
      .populate('customerId', 'name email')
      .populate('originHubId', 'name city');

    return res.status(200).json({
      success: true,
      parcels,
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;
