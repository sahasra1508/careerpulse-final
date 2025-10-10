const express = require('express');
const { body } = require('express-validator');
const { 
  getResources, 
  getResourceStats, 
  getResource, 
  createResource, 
  updateResource, 
  deleteResource 
} = require('../controllers/resourceController');
const { protect, authorize, checkOwnership } = require('../middleware/auth');
const Resource = require('../models/Resource');

const router = express.Router();

// Validation rules for resources
const resourceValidation = [
  body('companyName')
    .trim()
    .notEmpty()
    .withMessage('Company name is required')
    .isLength({ max: 100 })
    .withMessage('Company name cannot exceed 100 characters'),
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Title is required')
    .isLength({ max: 200 })
    .withMessage('Title cannot exceed 200 characters'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('Description is required')
    .isLength({ max: 1000 })
    .withMessage('Description cannot exceed 1000 characters'),
  body('category')
    .isIn(['interview-questions', 'tips', 'round-structure', 'experience', 'other'])
    .withMessage('Invalid category'),
  body('content')
    .trim()
    .notEmpty()
    .withMessage('Content is required'),
  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array'),
  body('difficulty')
    .optional()
    .isIn(['easy', 'medium', 'hard'])
    .withMessage('Invalid difficulty level')
];

// Public routes
router.get('/', getResources);
router.get('/stats', getResourceStats);
router.get('/:id', getResource);

// Protected routes (Admin/Mentor only)
router.post('/', protect, authorize('admin', 'mentor'), resourceValidation, createResource);

// Protected routes (Owner/Admin only)
router.put('/:id', protect, checkOwnership(Resource), resourceValidation, updateResource);
router.delete('/:id', protect, checkOwnership(Resource), deleteResource);

module.exports = router;
