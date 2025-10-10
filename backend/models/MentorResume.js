const mongoose = require('mongoose');

const mentorResumeSchema = new mongoose.Schema({
  mentorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true // Each mentor can have only one resume
  },
  resumeUrl: {
    type: String,
    required: [true, 'Resume URL is required']
  },
  fileName: {
    type: String,
    required: [true, 'File name is required']
  },
  fileSize: {
    type: Number,
    required: [true, 'File size is required']
  },
  isPublic: {
    type: Boolean,
    default: true
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  skills: [{
    type: String,
    trim: true,
    maxlength: [50, 'Skill cannot exceed 50 characters']
  }],
  experience: {
    type: String,
    trim: true,
    maxlength: [200, 'Experience cannot exceed 200 characters']
  }
}, {
  timestamps: true
});

// Index for better query performance
mentorResumeSchema.index({ mentorId: 1 });
mentorResumeSchema.index({ isPublic: 1 });

module.exports = mongoose.model('MentorResume', mentorResumeSchema);
