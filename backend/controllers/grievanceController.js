const Grievance = require('../models/Grievance');

// @desc    Submit a new grievance
// @route   POST /api/grievances
// @access  Private
const createGrievance = async (req, res) => {
  try {
    const { title, description, category } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({ message: 'Please provide title, description and category' });
    }

    const grievance = await Grievance.create({
      title,
      description,
      category,
      student: req.student._id,
    });

    res.status(201).json({ message: 'Grievance submitted successfully', grievance });
  } catch (error) {
    console.error('Create grievance error:', error.message);
    res.status(500).json({ message: error.message || 'Server error while submitting grievance' });
  }
};

// @desc    Get all grievances for the logged-in student
// @route   GET /api/grievances
// @access  Private
const getAllGrievances = async (req, res) => {
  try {
    const grievances = await Grievance.find({ student: req.student._id }).sort({ createdAt: -1 });
    res.status(200).json({ count: grievances.length, grievances });
  } catch (error) {
    console.error('Get grievances error:', error.message);
    res.status(500).json({ message: 'Server error while fetching grievances' });
  }
};

// @desc    Search grievances by title
// @route   GET /api/grievances/search?title=xyz
// @access  Private
const searchGrievances = async (req, res) => {
  try {
    const { title } = req.query;
    if (!title) {
      return res.status(400).json({ message: 'Please provide a search term via ?title= query param' });
    }

    const grievances = await Grievance.find({
      student: req.student._id,
      title: { $regex: title, $options: 'i' },
    }).sort({ createdAt: -1 });

    res.status(200).json({ count: grievances.length, grievances });
  } catch (error) {
    console.error('Search grievance error:', error.message);
    res.status(500).json({ message: 'Server error while searching grievances' });
  }
};

// @desc    Get grievance by ID
// @route   GET /api/grievances/:id
// @access  Private
const getGrievanceById = async (req, res) => {
  try {
    const grievance = await Grievance.findById(req.params.id);

    if (!grievance) {
      return res.status(404).json({ message: 'Grievance not found' });
    }

    // Ensure the grievance belongs to the logged-in student
    if (grievance.student.toString() !== req.student._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to access this grievance' });
    }

    res.status(200).json({ grievance });
  } catch (error) {
    console.error('Get grievance by ID error:', error.message);
    if (error.kind === 'ObjectId') {
      return res.status(400).json({ message: 'Invalid grievance ID' });
    }
    res.status(500).json({ message: 'Server error while fetching grievance' });
  }
};

// @desc    Update grievance
// @route   PUT /api/grievances/:id
// @access  Private
const updateGrievance = async (req, res) => {
  try {
    const grievance = await Grievance.findById(req.params.id);

    if (!grievance) {
      return res.status(404).json({ message: 'Grievance not found' });
    }

    if (grievance.student.toString() !== req.student._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to update this grievance' });
    }

    const { title, description, category, status } = req.body;

    if (title) grievance.title = title;
    if (description) grievance.description = description;
    if (category) grievance.category = category;
    if (status) grievance.status = status;

    const updatedGrievance = await grievance.save();
    res.status(200).json({ message: 'Grievance updated successfully', grievance: updatedGrievance });
  } catch (error) {
    console.error('Update grievance error:', error.message);
    if (error.kind === 'ObjectId') {
      return res.status(400).json({ message: 'Invalid grievance ID' });
    }
    res.status(500).json({ message: 'Server error while updating grievance' });
  }
};

// @desc    Delete grievance
// @route   DELETE /api/grievances/:id
// @access  Private
const deleteGrievance = async (req, res) => {
  try {
    const grievance = await Grievance.findById(req.params.id);

    if (!grievance) {
      return res.status(404).json({ message: 'Grievance not found' });
    }

    if (grievance.student.toString() !== req.student._id.toString()) {
      return res.status(403).json({ message: 'Not authorized to delete this grievance' });
    }

    await grievance.deleteOne();
    res.status(200).json({ message: 'Grievance deleted successfully' });
  } catch (error) {
    console.error('Delete grievance error:', error.message);
    if (error.kind === 'ObjectId') {
      return res.status(400).json({ message: 'Invalid grievance ID' });
    }
    res.status(500).json({ message: 'Server error while deleting grievance' });
  }
};

module.exports = {
  createGrievance,
  getAllGrievances,
  getGrievanceById,
  searchGrievances,
  updateGrievance,
  deleteGrievance,
};
