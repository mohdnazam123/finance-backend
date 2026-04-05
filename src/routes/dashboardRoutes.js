const express = require('express');
const router = express.Router();
const {
  getDashboardSummary,
  getCategoryWiseTotals,
  getRecentActivity,
  getTrends,
} = require('../controllers/dashboardController');
const { protect } = require('../middleware/auth');


router.get('/summary', protect, getDashboardSummary);
router.get('/categories', protect, getCategoryWiseTotals);
router.get('/recent', protect, getRecentActivity);
router.get('/trends', protect, getTrends);

module.exports = router;