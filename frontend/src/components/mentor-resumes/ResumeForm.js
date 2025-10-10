import React, { useState, useEffect } from 'react';

const ResumeForm = ({ 
  isOpen, 
  onClose, 
  onSubmit, 
  resume = null, 
  title = 'Upload Resume' 
}) => {
  const [formData, setFormData] = useState({
    description: '',
    skills: '',
    experience: '',
    isPublic: true,
    resume: null
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (resume) {
      setFormData({
        description: resume.description || '',
        skills: resume.skills?.join(', ') || '',
        experience: resume.experience || '',
        isPublic: resume.isPublic !== false,
        resume: null
      });
    } else {
      setFormData({
        description: '',
        skills: '',
        experience: '',
        isPublic: true,
        resume: null
      });
    }
  }, [resume, isOpen]);

  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : type === 'file' ? files[0] : value
    });
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors({
        ...errors,
        [name]: ''
      });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!resume && !formData.resume) {
      newErrors.resume = 'Resume file is required';
    } else if (formData.resume && formData.resume.type !== 'application/pdf') {
      newErrors.resume = 'Only PDF files are allowed';
    } else if (formData.resume && formData.resume.size > 5 * 1024 * 1024) {
      newErrors.resume = 'File size must be less than 5MB';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    try {
      const submitData = new FormData();
      
      if (formData.resume) {
        submitData.append('resume', formData.resume);
      }
      submitData.append('description', formData.description);
      submitData.append('skills', formData.skills);
      submitData.append('experience', formData.experience);
      submitData.append('isPublic', formData.isPublic);

      await onSubmit(submitData);
      onClose();
    } catch (error) {
      console.error('Error submitting form:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div 
          className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity"
          onClick={onClose}
        ></div>

        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <form onSubmit={handleSubmit}>
            <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
              <h3 className="text-lg font-semibold mb-4">{title}</h3>
              
              <div className="space-y-4">
                {!resume && (
                  <div>
                    <label className="form-label">Resume File *</label>
                    <input
                      type="file"
                      name="resume"
                      accept=".pdf"
                      onChange={handleChange}
                      className={`input-field ${errors.resume ? 'border-red-500 focus:ring-red-500' : ''}`}
                    />
                    {errors.resume && (
                      <p className="form-error">{errors.resume}</p>
                    )}
                    <p className="text-sm text-gray-500 mt-1">
                      Only PDF files are allowed. Maximum file size: 5MB
                    </p>
                  </div>
                )}

                {resume && (
                  <div>
                    <label className="form-label">Current Resume</label>
                    <div className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                      <svg className="w-8 h-8 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                      </svg>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{resume.fileName}</p>
                        <p className="text-xs text-gray-500">{(resume.fileSize / 1024 / 1024).toFixed(2)} MB</p>
                      </div>
                    </div>
                    <p className="text-sm text-gray-500 mt-2">
                      To update, select a new file below
                    </p>
                    <input
                      type="file"
                      name="resume"
                      accept=".pdf"
                      onChange={handleChange}
                      className="input-field mt-2"
                    />
                  </div>
                )}

                <div>
                  <label className="form-label">Description</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows="3"
                    className="input-field"
                    placeholder="Brief description about yourself and your experience..."
                  />
                </div>

                <div>
                  <label className="form-label">Skills</label>
                  <input
                    type="text"
                    name="skills"
                    value={formData.skills}
                    onChange={handleChange}
                    className="input-field"
                    placeholder="Comma-separated skills (e.g., React, Node.js, Python)"
                  />
                  <p className="text-sm text-gray-500 mt-1">Separate skills with commas</p>
                </div>

                <div>
                  <label className="form-label">Experience</label>
                  <input
                    type="text"
                    name="experience"
                    value={formData.experience}
                    onChange={handleChange}
                    className="input-field"
                    placeholder="e.g., 2 years at Google, Full Stack Developer"
                  />
                </div>

                <div className="flex items-center">
                  <input
                    type="checkbox"
                    name="isPublic"
                    checked={formData.isPublic}
                    onChange={handleChange}
                    className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                  />
                  <label className="ml-2 block text-sm text-gray-900">
                    Make resume public (visible to students)
                  </label>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
              <button
                type="submit"
                disabled={loading}
                className="btn-primary sm:ml-3 sm:w-auto"
              >
                {loading ? 'Saving...' : resume ? 'Update Resume' : 'Upload Resume'}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="btn-secondary mt-3 sm:mt-0 sm:w-auto"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ResumeForm;
