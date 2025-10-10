import React, { useState, useEffect } from 'react';
import { placementAPI } from '../services/api';
import PlacementChart from '../components/charts/PlacementChart';
import LoadingSpinner from '../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const Dashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    company: '',
    branch: '',
    year: ''
  });

  useEffect(() => {
    fetchStats();
  }, [filters]);

  const fetchStats = async () => {
    try {
      setLoading(true);
      const response = await placementAPI.getPlacementStats(filters);
      setStats(response.data);
    } catch (error) {
      console.error('Error fetching stats:', error);
      toast.error('Failed to fetch placement statistics');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    setFilters({
      ...filters,
      [e.target.name]: e.target.value
    });
  };

  const prepareChartData = (data, labelKey, valueKey, label = 'Value') => {
    return {
      labels: data.map(item => item[labelKey] || item._id),
      datasets: [
        {
          label: label,
          data: data.map(item => item[valueKey]),
          backgroundColor: [
            'rgba(59, 130, 246, 0.8)',
            'rgba(16, 185, 129, 0.8)',
            'rgba(245, 158, 11, 0.8)',
            'rgba(239, 68, 68, 0.8)',
            'rgba(139, 92, 246, 0.8)',
            'rgba(236, 72, 153, 0.8)',
            'rgba(6, 182, 212, 0.8)',
            'rgba(34, 197, 94, 0.8)',
          ],
          borderColor: [
            'rgba(59, 130, 246, 1)',
            'rgba(16, 185, 129, 1)',
            'rgba(245, 158, 11, 1)',
            'rgba(239, 68, 68, 1)',
            'rgba(139, 92, 246, 1)',
            'rgba(236, 72, 153, 1)',
            'rgba(6, 182, 212, 1)',
            'rgba(34, 197, 94, 1)',
          ],
          borderWidth: 1,
        },
      ],
    };
  };

  const prepareLineChartData = (data, labelKey, valueKey, label = 'Value') => {
    return {
      labels: data.map(item => item[labelKey] || item._id).sort(),
      datasets: [
        {
          label: label,
          data: data.map(item => item[valueKey]),
          borderColor: 'rgba(59, 130, 246, 1)',
          backgroundColor: 'rgba(59, 130, 246, 0.1)',
          borderWidth: 2,
          fill: true,
          tension: 0.4,
        },
      ],
    };
  };

  if (loading) {
    return <LoadingSpinner text="Loading dashboard..." />;
  }

  if (!stats) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500">No data available</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">Placement statistics and insights</p>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <h3 className="text-lg font-semibold mb-4">Filters</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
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
            <label className="form-label">Branch</label>
            <input
              type="text"
              name="branch"
              value={filters.branch}
              onChange={handleFilterChange}
              placeholder="Filter by branch"
              className="input-field"
            />
          </div>
          <div>
            <label className="form-label">Year</label>
            <select
              name="year"
              value={filters.year}
              onChange={handleFilterChange}
              className="input-field"
            >
              <option value="">All Years</option>
              <option value="2023">2023</option>
              <option value="2022">2022</option>
              <option value="2021">2021</option>
              <option value="2020">2020</option>
            </select>
          </div>
        </div>
      </div>

      {/* Company Statistics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="chart-container">
          <h3 className="text-lg font-semibold mb-4">Top Companies by Offers</h3>
          <PlacementChart
            data={prepareChartData(stats.companyStats?.slice(0, 8) || [], '_id', 'totalOffers', 'Total Offers')}
            type="bar"
          />
        </div>

        <div className="chart-container">
          <h3 className="text-lg font-semibold mb-4">Average Package by Company</h3>
          <PlacementChart
            data={prepareChartData(stats.companyStats?.slice(0, 8) || [], '_id', 'avgPackage', 'Average Package (LPA)')}
            type="bar"
          />
        </div>
      </div>

      {/* Year-wise Trends */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="chart-container">
          <h3 className="text-lg font-semibold mb-4">Year-wise Placement Trends</h3>
          <PlacementChart
            data={prepareLineChartData(stats.yearStats || [], '_id', 'totalOffers', 'Total Offers')}
            type="line"
          />
        </div>

        <div className="chart-container">
          <h3 className="text-lg font-semibold mb-4">Year-wise Average Package</h3>
          <PlacementChart
            data={prepareLineChartData(stats.yearStats || [], '_id', 'avgPackage', 'Average Package (LPA)')}
            type="line"
          />
        </div>
      </div>

      {/* Branch and Role Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="chart-container">
          <h3 className="text-lg font-semibold mb-4">Branch-wise Distribution</h3>
          <PlacementChart
            data={prepareChartData(stats.branchStats?.slice(0, 6) || [], '_id', 'totalOffers', 'Total Offers')}
            type="doughnut"
          />
        </div>

        <div className="chart-container">
          <h3 className="text-lg font-semibold mb-4">Role Distribution</h3>
          <PlacementChart
            data={prepareChartData(stats.roleStats?.slice(0, 6) || [], '_id', 'totalOffers', 'Total Offers')}
            type="doughnut"
          />
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="stat-card">
          <div className="stat-value text-primary-600">
            {stats.companyStats?.reduce((sum, item) => sum + item.totalOffers, 0) || 0}
          </div>
          <div className="stat-label">Total Offers</div>
        </div>
        <div className="stat-card">
          <div className="stat-value text-green-600">
            {stats.companyStats?.length || 0}
          </div>
          <div className="stat-label">Companies</div>
        </div>
        <div className="stat-card">
          <div className="stat-value text-blue-600">
            {stats.branchStats?.length || 0}
          </div>
          <div className="stat-label">Branches</div>
        </div>
        <div className="stat-card">
          <div className="stat-value text-purple-600">
            {Math.round(stats.companyStats?.reduce((sum, item) => sum + item.avgPackage, 0) / (stats.companyStats?.length || 1)) || 0}
          </div>
          <div className="stat-label">Avg Package (LPA)</div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
