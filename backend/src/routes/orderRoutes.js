const express = require('express');
const router = express.Router();
const { 
  createOrder, 
  getOrders, 
  getOrderById, 
  updateOrderStatus, 
  acceptOrder, 
  getAvailableOrders, 
  startPickup, 
  completeDelivery,
  getDriverStats,
  updateDriverLocation,
  getDriverLocation
} = require('../controllers/orderController');
const { authenticateToken } = require('../middleware/auth');

// Order routes
router.post('/orders', authenticateToken, createOrder);
router.get('/orders', authenticateToken, getOrders);
router.get('/orders/available', authenticateToken, getAvailableOrders);
router.get('/orders/:id', authenticateToken, getOrderById);
router.put('/orders/:id', authenticateToken, updateOrderStatus);
router.post('/orders/:id/accept', authenticateToken, acceptOrder);
router.post('/orders/:id/start-pickup', authenticateToken, startPickup);
router.post('/orders/:id/complete', authenticateToken, completeDelivery);

// Driver routes
router.get('/driver/stats', authenticateToken, getDriverStats);
router.put('/driver/location', authenticateToken, updateDriverLocation);
router.get('/driver/:id/location', authenticateToken, getDriverLocation);

module.exports = router;
