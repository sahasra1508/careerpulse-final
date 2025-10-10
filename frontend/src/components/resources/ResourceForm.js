import React, { useState, useEffect } from 'react';

const ResourceForm = ({ 
  isOpen, 
  onClose, 
  onSubmit, 
  resource = null, 
  title = 'Add Resource' 
}) => {
  const [formData, setFormData] = useState({
    companyName: '',
    title: '',
    description: '',
    category: 'other',
    content: '',
    tags: '',
    difficulty: 'medium'
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (resource) {
      setFormData({
        companyName: resource.companyName || '',
        title: resource.title || '',
        description: resource.description || '',
        category: resource.category || 'other',
        content: resource.content || '',
        tags: resource.tags?.join(', ') || '',
        difficulty: resource.difficulty || 'medium'
      });
    } else {
      setFormData({
        companyName: '',
        title: '',
        description: '',
        category: 'other',
        content: '',
        tags: '',
        difficulty: 'medium'
      });
    }
  }, [resource, isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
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

    if (!formData.companyName.trim()) {
      newErrors.companyName = 'Company name is required';
    }

    if (!formData.title.trim()) {
      newErrors.title = 'Title is required';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    }

    if (!formData.content.trim()) {
      newErrors.content = 'Content is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setLoading(true);
    try {
      await onSubmit({
        ...formData,
        tags: formData.tags ? formData.tags.split(',').map(tag => tag.trim()).filter(tag => tag) : []
      });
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

        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
          <form onSubmit={handleSubmit}>
            <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
              <h3 className="text-lg font-semibold mb-4">{title}</h3>
              
              <div className="space-y-4">
                <div>
                  <label className="form-label">Company Name *</label>
                  <input
                    type="text"
                    name="companyName"
                    value={formData.companyName}
                    onChange={handleChange}
                    className={`input-field ${errors.companyName ? 'border-red-500 focus:ring-red-500' : ''}`}
                    placeholder="Enter company name"
                  />
                  {errors.companyName && (
                    <p className="form-error">{errors.companyName}</p>
                  )}
                </div>

                <div>
                  <label className="form-label">Title *</label>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    className={`input-field ${errors.title ? 'border-red-500 focus:ring-red-500' : ''}`}
                    placeholder="Enter resource title"
                  />
                  {errors.title && (
                    <p className="form-error">{errors.title}</p>
                  )}
                </div>

                <div>
                  <label className="form-label">Description *</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows="2"
                    className={`input-field ${errors.description ? 'border-red-500 focus:ring-red-500' : ''}`}
                    placeholder="Brief description of the resource"
                  />
                  {errors.description && (
                    <p className="form-error">{errors.description}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="form-label">Category *</label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      className="input-field"
                    >
                      <option value="interview-questions">Interview Questions</option>
                      <option value="tips">Tips & Tricks</option>
                      <option value="round-structure">Round Structure</option>
                      <option value="experience">Interview Experience</option>
                      <option value="other">Other</option>
                    </select>
                  </div>

                  <div>
                    <label className="form-label">Difficulty</label>
                    <select
                      name="difficulty"
                      value={formData.difficulty}
                      onChange={handleChange}
                      className="input-field"
                    >
                      <option value="easy">Easy</option>
                      <option value="medium">Medium</option>
                      <option value="hard">Hard</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="form-label">Content *</label>
                  <textarea
                    name="content"
                    value={formData.content}
                    onChange={handleChange}
                    rows="6"
                    className={`input-field ${errors.content ? 'border-red-500 focus:ring-red-500' : ''}`}
                    placeholder="Detailed content, questions, tips, etc."
                  />
                  {errors.content && (
                    <p className="form-error">{errors.content}</p>
                  )}
                </div>

                <div>
                  <label className="form-label">Tags</label>
                  <input
                    type="text"
                    name="tags"
                    value={formData.tags}
                    onChange={handleChange}
                    className="input-field"
                    placeholder="Comma-separated tags (e.g., algorithms, data structures, system design)"
                  />
                  <p className="text-sm text-gray-500 mt-1">Separate tags with commas</p>
                </div>
              </div>
            </div>

            <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
              <button
                type="submit"
                disabled={loading}
                className="btn-primary sm:ml-3 sm:w-auto"
              >
                {loading ? 'Saving...' : 'Save'}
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

export default ResourceForm;
