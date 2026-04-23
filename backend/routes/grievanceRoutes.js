const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const {
  createGrievance,
  getAllGrievances,
  getGrievanceById,
  searchGrievances,
  updateGrievance,
  deleteGrievance,
} = require('../controllers/grievanceController');

// IMPORTANT: /search must be defined BEFORE /:id to avoid route conflict
// GET /api/grievances/search?title=xyz
router.get('/search', protect, searchGrievances);

// POST /api/grievances
router.post('/', protect, createGrievance);

// GET /api/grievances
router.get('/', protect, getAllGrievances);

// GET /api/grievances/:id
router.get('/:id', protect, getGrievanceById);

// PUT /api/grievances/:id
router.put('/:id', protect, updateGrievance);

// DELETE /api/grievances/:id
router.delete('/:id', protect, deleteGrievance);

module.exports = router;
