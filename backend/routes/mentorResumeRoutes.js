const express = require('express');
const { body } = require('express-validator');
const multer = require('multer');
const path = require('path');
const { 
  getMentorResumes, 
  getMentorResume, 
  getMyResume,
  uploadMentorResume, 
  updateMentorResume, 
  deleteMentorResume 
} = require('../controllers/mentorResumeController');
const { protect, authorize, checkMentorOwnership } = require('../middleware/auth');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, 'resume-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  // Accept only PDF files
  if (file.mimetype === 'application/pdf') {
    cb(null, true);
  } else {
    cb(new Error('Only PDF files are allowed'), false);
  }
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024 // 5MB limit
  },
  fileFilter: fileFilter
});

// Validation rules for mentor resume
const mentorResumeValidation = [
  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),
  body('experience')
    .optional()
    .trim()
    .isLength({ max: 200 })
    .withMessage('Experience cannot exceed 200 characters'),
  body('skills')
    .optional()
    .isString()
    .withMessage('Skills must be a comma-separated string'),
  body('isPublic')
    .optional()
    .isBoolean()
    .withMessage('isPublic must be a boolean')
];

// Public routes
router.get('/', getMentorResumes);
router.get('/:id', getMentorResume);

// Protected routes (Mentor only)
router.get('/my-resume', protect, authorize('mentor'), getMyResume);
router.post('/', protect, authorize('mentor'), upload.single('resume'), mentorResumeValidation, uploadMentorResume);

// Protected routes (Owner only)
router.put('/:id', protect, checkMentorOwnership, upload.single('resume'), mentorResumeValidation, updateMentorResume);
router.delete('/:id', protect, checkMentorOwnership, deleteMentorResume);

module.exports = router;
