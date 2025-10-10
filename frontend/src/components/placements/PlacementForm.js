import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import ConfirmModal from '../common/ConfirmModal';

const PlacementForm = ({ 
  isOpen, 
  onClose, 
  onSubmit, 
  placement = null, 
  title = 'Add Placement Data' 
}) => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    companyName: '',
    year: new Date().getFullYear(),
    branch: '',
    role: '',
    highestPackage: '',
    averagePackage: '',
    totalOffers: '',
    description: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (placement) {
      setFormData({
        companyName: placement.companyName || '',
        year: placement.year || new Date().getFullYear(),
        branch: placement.branch || '',
        role: placement.role || '',
        highestPackage: placement.highestPackage || '',
        averagePackage: placement.averagePackage || '',
        totalOffers: placement.totalOffers || '',
        description: placement.description || ''
      });
    } else {
      setFormData({
        companyName: '',
        year: new Date().getFullYear(),
        branch: user?.branch || '',
        role: '',
        highestPackage: '',
        averagePackage: '',
        totalOffers: '',
        description: ''
      });
    }
  }, [placement, user, isOpen]);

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

    if (!formData.year || formData.year < 2020 || formData.year > new Date().getFullYear() + 1) {
      newErrors.year = 'Please enter a valid year';
    }

    if (!formData.branch.trim()) {
      newErrors.branch = 'Branch is required';
    }

    if (!formData.role.trim()) {
      newErrors.role = 'Role is required';
    }

    if (!formData.highestPackage || formData.highestPackage <= 0) {
      newErrors.highestPackage = 'Highest package must be greater than 0';
    }

    if (!formData.averagePackage || formData.averagePackage <= 0) {
      newErrors.averagePackage = 'Average package must be greater than 0';
    }

    if (!formData.totalOffers || formData.totalOffers < 1) {
      newErrors.totalOffers = 'Total offers must be at least 1';
    }

    if (parseFloat(formData.averagePackage) > parseFloat(formData.highestPackage)) {
      newErrors.averagePackage = 'Average package cannot be greater than highest package';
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
        year: parseInt(formData.year),
        highestPackage: parseFloat(formData.highestPackage),
        averagePackage: parseFloat(formData.averagePackage),
        totalOffers: parseInt(formData.totalOffers)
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

        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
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

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="form-label">Year *</label>
                    <input
                      type="number"
                      name="year"
                      value={formData.year}
                      onChange={handleChange}
                      min="2020"
                      max={new Date().getFullYear() + 1}
                      className={`input-field ${errors.year ? 'border-red-500 focus:ring-red-500' : ''}`}
                    />
                    {errors.year && (
                      <p className="form-error">{errors.year}</p>
                    )}
                  </div>

                  <div>
                    <label className="form-label">Branch *</label>
                    <input
                      type="text"
                      name="branch"
                      value={formData.branch}
                      onChange={handleChange}
                      className={`input-field ${errors.branch ? 'border-red-500 focus:ring-red-500' : ''}`}
                      placeholder="e.g., CSE, IT"
                    />
                    {errors.branch && (
                      <p className="form-error">{errors.branch}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="form-label">Role *</label>
                  <input
                    type="text"
                    name="role"
                    value={formData.role}
                    onChange={handleChange}
                    className={`input-field ${errors.role ? 'border-red-500 focus:ring-red-500' : ''}`}
                    placeholder="e.g., Software Engineer, Data Scientist"
                  />
                  {errors.role && (
                    <p className="form-error">{errors.role}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="form-label">Highest Package (LPA) *</label>
                    <input
                      type="number"
                      name="highestPackage"
                      value={formData.highestPackage}
                      onChange={handleChange}
                      step="0.1"
                      min="0"
                      className={`input-field ${errors.highestPackage ? 'border-red-500 focus:ring-red-500' : ''}`}
                      placeholder="0.0"
                    />
                    {errors.highestPackage && (
                      <p className="form-error">{errors.highestPackage}</p>
                    )}
                  </div>

                  <div>
                    <label className="form-label">Average Package (LPA) *</label>
                    <input
                      type="number"
                      name="averagePackage"
                      value={formData.averagePackage}
                      onChange={handleChange}
                      step="0.1"
                      min="0"
                      className={`input-field ${errors.averagePackage ? 'border-red-500 focus:ring-red-500' : ''}`}
                      placeholder="0.0"
                    />
                    {errors.averagePackage && (
                      <p className="form-error">{errors.averagePackage}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="form-label">Total Offers *</label>
                  <input
                    type="number"
                    name="totalOffers"
                    value={formData.totalOffers}
                    onChange={handleChange}
                    min="1"
                    className={`input-field ${errors.totalOffers ? 'border-red-500 focus:ring-red-500' : ''}`}
                    placeholder="1"
                  />
                  {errors.totalOffers && (
                    <p className="form-error">{errors.totalOffers}</p>
                  )}
                </div>

                <div>
                  <label className="form-label">Description</label>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    rows="3"
                    className="input-field"
                    placeholder="Additional details about the placement..."
                  />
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

export default PlacementForm;
