import React, { useState, useEffect } from 'react';
import { resourceAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import ResourceForm from '../components/resources/ResourceForm';
import ConfirmModal from '../components/common/ConfirmModal';
import LoadingSpinner from '../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const Resources = () => {
  const { user, hasAnyRole, isOwner } = useAuth();
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingResource, setEditingResource] = useState(null);
  const [deleteModal, setDeleteModal] = useState({ isOpen: false, resource: null });
  const [filters, setFilters] = useState({
    company: '',
    category: '',
    search: '',
    page: 1,
    limit: 10
  });
  const [pagination, setPagination] = useState({});

  useEffect(() => {
    fetchResources();
  }, [filters]);

  const fetchResources = async () => {
    try {
      setLoading(true);
      const response = await resourceAPI.getResources(filters);
      setResources(response.data.resources);
      setPagination({
        totalPages: response.data.totalPages,
        currentPage: response.data.currentPage,
        total: response.data.total
      });
    } catch (error) {
      console.error('Error fetching resources:', error);
      toast.error('Failed to fetch resources');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value,
      page: 1
    });
  };

  const handlePageChange = (page) => {
    setFilters({
      ...filters,
      page
    });
  };

  const handleCreateResource = async (resourceData) => {
    try {
      const response = await resourceAPI.createResource(resourceData);
      setResources([response.data, ...resources]);
      toast.success('Resource added successfully');
      fetchResources(); // Refresh to get updated data
    } catch (error) {
      console.error('Error creating resource:', error);
      toast.error(error.response?.data?.message || 'Failed to add resource');
      throw error;
    }
  };

  const handleEditResource = async (resourceData) => {
    try {
      const response = await resourceAPI.updateResource(editingResource._id, resourceData);
      setResources(resources.map(r => 
        r._id === editingResource._id ? response.data : r
      ));
      toast.success('Resource updated successfully');
      setEditingResource(null);
    } catch (error) {
      console.error('Error updating resource:', error);
      toast.error(error.response?.data?.message || 'Failed to update resource');
      throw error;
    }
  };

  const handleDeleteResource = async () => {
    try {
      await resourceAPI.deleteResource(deleteModal.resource._id);
      setResources(resources.filter(r => r._id !== deleteModal.resource._id));
      toast.success('Resource deleted successfully');
      setDeleteModal({ isOpen: false, resource: null });
    } catch (error) {
      console.error('Error deleting resource:', error);
      toast.error(error.response?.data?.message || 'Failed to delete resource');
    }
  };

  const canEdit = (resource) => {
    return hasAnyRole(['admin', 'mentor']) && (isOwner(resource.createdBy._id) || user.role === 'admin');
  };

  const canDelete = (resource) => {
    return hasAnyRole(['admin', 'mentor']) && (isOwner(resource.createdBy._id) || user.role === 'admin');
  };

  const getCategoryColor = (category) => {
    const colors = {
      'interview-questions': 'bg-blue-100 text-blue-800',
      'tips': 'bg-green-100 text-green-800',
      'round-structure': 'bg-purple-100 text-purple-800',
      'experience': 'bg-yellow-100 text-yellow-800',
      'other': 'bg-gray-100 text-gray-800'
    };
    return colors[category] || colors.other;
  };

  const getDifficultyColor = (difficulty) => {
    const colors = {
      'easy': 'bg-green-100 text-green-800',
      'medium': 'bg-yellow-100 text-yellow-800',
      'hard': 'bg-red-100 text-red-800'
    };
    return colors[difficulty] || colors.medium;
  };

  if (loading && resources.length === 0) {
    return <LoadingSpinner text="Loading resources..." />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Interview Resources</h1>
          <p className="text-gray-600">Browse and manage interview preparation materials</p>
        </div>
        {hasAnyRole(['admin', 'mentor']) && (
          <button
            onClick={() => setShowForm(true)}
            className="btn-primary"
          >
            Add Resource
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Filters</h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="form-label">Company</label>
            <input
              type="text"
              name="company"
              value={filters.company}
              onChange={handleFilterChange}
              placeholder="Filter by company"
              className="input-field"
            />
          </div>
          <div>
            <label className="form-label">Category</label>
            <select
              name="category"
              value={filters.category}
              onChange={handleFilterChange}
              className="input-field"
            >
              <option value="">All Categories</option>
              <option value="interview-questions">Interview Questions</option>
              <option value="tips">Tips & Tricks</option>
              <option value="round-structure">Round Structure</option>
              <option value="experience">Interview Experience</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label className="form-label">Search</label>
            <input
              type="text"
              name="search"
              value={filters.search}
              onChange={handleFilterChange}
              placeholder="Search resources..."
              className="input-field"
            />
          </div>
          <div className="flex items-end">
            <button
              onClick={() => setFilters({ company: '', category: '', search: '', page: 1, limit: 10 })}
              className="btn-secondary w-full"
            >
              Clear Filters
            </button>
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="text-sm text-gray-600">
        Showing {resources.length} of {pagination.total} results
      </div>

      {/* Resources Grid */}
      {resources.length === 0 ? (
        <div className="card">
          <div className="text-center py-12">
            <p className="text-gray-500">No resources found</p>
            {hasAnyRole(['admin', 'mentor']) && (
              <button
                onClick={() => setShowForm(true)}
                className="btn-primary mt-4"
              >
                Add First Resource
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {resources.map((resource) => (
            <div key={resource._id} className="card hover:shadow-md transition-shadow">
              <div className="flex justify-between items-start mb-3">
                <div className="flex space-x-2">
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(resource.category)}`}>
                    {resource.category.replace('-', ' ')}
                  </span>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(resource.difficulty)}`}>
                    {resource.difficulty}
                  </span>
                </div>
                {hasAnyRole(['admin', 'mentor']) && (
                  <div className="flex space-x-1">
                    {canEdit(resource) && (
                      <button
                        onClick={() => setEditingResource(resource)}
                        className="text-primary-600 hover:text-primary-800 text-sm"
                      >
                        Edit
                      </button>
                    )}
                    {canDelete(resource) && (
                      <button
                        onClick={() => setDeleteModal({ isOpen: true, resource })}
                        className="text-red-600 hover:text-red-800 text-sm"
                      >
                        Delete
                      </button>
                    )}
                  </div>
                )}
              </div>

              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {resource.title}
              </h3>

              <p className="text-gray-600 text-sm mb-3 line-clamp-3">
                {resource.description}
              </p>

              <div className="text-xs text-gray-500 mb-3">
                <p><span className="font-medium">Company:</span> {resource.companyName}</p>
                <p><span className="font-medium">Created by:</span> {resource.createdBy.name}</p>
              </div>

              {resource.tags && resource.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-3">
                  {resource.tags.slice(0, 3).map((tag, index) => (
                    <span key={index} className="inline-flex items-center px-2 py-1 rounded text-xs bg-gray-100 text-gray-700">
                      {tag}
                    </span>
                  ))}
                  {resource.tags.length > 3 && (
                    <span className="text-xs text-gray-500">+{resource.tags.length - 3} more</span>
                  )}
                </div>
              )}

              <div className="bg-gray-50 p-3 rounded-lg">
                <p className="text-sm text-gray-700 line-clamp-4">
                  {resource.content}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between bg-white px-6 py-3 border border-gray-200 rounded-lg">
          <div className="text-sm text-gray-700">
            Page {pagination.currentPage} of {pagination.totalPages}
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => handlePageChange(pagination.currentPage - 1)}
              disabled={pagination.currentPage === 1}
              className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Previous
            </button>
            <button
              onClick={() => handlePageChange(pagination.currentPage + 1)}
              disabled={pagination.currentPage === pagination.totalPages}
              className="btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Forms and Modals */}
      <ResourceForm
        isOpen={showForm}
        onClose={() => setShowForm(false)}
        onSubmit={handleCreateResource}
        title="Add Resource"
      />

      <ResourceForm
        isOpen={!!editingResource}
        onClose={() => setEditingResource(null)}
        onSubmit={handleEditResource}
        resource={editingResource}
        title="Edit Resource"
      />

      <ConfirmModal
        isOpen={deleteModal.isOpen}
        onClose={() => setDeleteModal({ isOpen: false, resource: null })}
        onConfirm={handleDeleteResource}
        title="Delete Resource"
        message={`Are you sure you want to delete "${deleteModal.resource?.title}"?`}
        type="danger"
        confirmText="Delete"
      />
    </div>
  );
};

export default Resources;
