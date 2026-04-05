const Record = require('../models/Record');

const getDashboardSummary = async (req, res) => {
  try {
    const incomeResult = await Record.aggregate([
      { $match: { type: 'income', isDeleted: false } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);

    const expenseResult = await Record.aggregate([
      { $match: { type: 'expense', isDeleted: false } },
      { $group: { _id: null, total: { $sum: '$amount' } } },
    ]);

    const totalIncome = incomeResult[0]?.total || 0;
    const totalExpenses = expenseResult[0]?.total || 0;
    const netBalance = totalIncome - totalExpenses;

    res.status(200).json({
      success: true,
      data: { totalIncome, totalExpenses, netBalance },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


const getCategoryWiseTotals = async (req, res) => {
  try {
    const result = await Record.aggregate([
      { $match: { isDeleted: false } },
      {
        $group: {
          _id: { category: '$category', type: '$type' },
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      {
        $group: {
          _id: '$_id.category',
          breakdown: {
            $push: {
              type: '$_id.type',
              total: '$total',
              count: '$count',
            },
          },
          categoryTotal: { $sum: '$total' },
        },
      },
      { $sort: { categoryTotal: -1 } },
    ]);

    res.status(200).json({
      success: true,
      count: result.length,
      data: result,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


const getRecentActivity = async (req, res) => {
  try {
    const records = await Record.find({ isDeleted: false })
      .populate('createdBy', 'name role')
      .sort({ createdAt: -1 })
      .limit(10);

    res.status(200).json({
      success: true,
      count: records.length,
      data: records,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};


const getTrends = async (req, res) => {
  try {
    const { period = 'monthly' } = req.query;

    let groupBy;
    if (period === 'weekly') {
      groupBy = {
        year: { $year: '$date' },
        week: { $week: '$date' },
      };
    } else {
      groupBy = {
        year: { $year: '$date' },
        month: { $month: '$date' },
      };
    }

    const result = await Record.aggregate([
      { $match: { isDeleted: false } },
      {
        $group: {
          _id: { ...groupBy, type: '$type' },
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.week': 1 } },
    ]);

    const formatted = {};
    result.forEach((item) => {
      const key =
        period === 'weekly'
          ? `${item._id.year}-W${item._id.week}`
          : `${item._id.year}-${String(item._id.month).padStart(2, '0')}`;

      if (!formatted[key]) {
        formatted[key] = { period: key, income: 0, expense: 0 };
      }
      formatted[key][item._id.type] = item.total;
    });

    res.status(200).json({
      success: true,
      period,
      data: Object.values(formatted),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getDashboardSummary,
  getCategoryWiseTotals,
  getRecentActivity,
  getTrends,
};