const express = require('express');
const router = express.Router();
const {
  createRecord,
  getAllRecords,
  getRecordById,
  updateRecord,
  deleteRecord,
} = require('../controllers/recordController');
const { protect } = require('../middleware/auth');
const { roleCheck } = require('../middleware/roleCheck');


router.get('/', protect, roleCheck('admin', 'analyst'), getAllRecords);
router.get('/:id', protect, roleCheck('admin', 'analyst'), getRecordById);


router.post('/', protect, roleCheck('admin'), createRecord);
router.put('/:id', protect, roleCheck('admin'), updateRecord);
router.delete('/:id', protect, roleCheck('admin'), deleteRecord);

module.exports = router;