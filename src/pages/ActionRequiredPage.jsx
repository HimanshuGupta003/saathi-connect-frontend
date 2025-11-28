import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import StatusTag from '../components/StatusTag';

const ActionRequiredPage = () => {
  const [activeTab, setActiveTab] = useState('sla'); // 'sla' or 'manual'
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchActionableReports = async () => {
      setLoading(true);
      let params = new URLSearchParams();

      if (activeTab === 'sla') {
        // Fetch reports escalated to 'Critical' priority by the SLA job
        params.append('priority', 'Critical');
      } else {
        // Fetch reports that need manual review.
        // NOTE: Your backend/AI must assign this specific category.
        params.append('category', 'Unclassified');
        params.append('status', 'Pending');
      }

      try {
        const response = await api.get(`/reports/all?${params.toString()}`);
        setReports(response.data);
      } catch (error) {
        console.error(`Failed to fetch ${activeTab} reports:`, error);
      } finally {
        setLoading(false);
      }
    };

    fetchActionableReports();
  }, [activeTab]); // Refetch data whenever the active tab changes

  const renderTable = () => {
    if (loading) return <p className="text-center py-4">Loading reports...</p>;
    if (reports.length === 0) return <p className="text-center py-4">No reports in this queue.</p>;

    return (
      <table className="min-w-full bg-white">
        <thead className="bg-gray-800 text-white">
          <tr>
            <th className="py-3 px-4 text-left">Category / Reason</th>
            <th className="py-3 px-4 text-left">Status</th>
            <th className="py-3 px-4 text-left">Submitted On</th>
            <th className="py-3 px-4 text-left">Actions</th>
          </tr>
        </thead>
        <tbody className="text-gray-700">
          {reports.map(report => (
            <tr key={report._id} className="border-b border-gray-200 hover:bg-gray-100">
              <td className="py-3 px-4">{activeTab === 'sla' ? report.category : report.description}</td>
              <td className="py-3 px-4"><StatusTag text={report.status} /></td>
              <td className="py-3 px-4">{new Date(report.createdAt).toLocaleDateString()}</td>
              <td className="py-3 px-4">
                <Link to={`/admin/reports/${report._id}`} className="text-indigo-600 hover:text-indigo-900 font-semibold">
                  {activeTab === 'sla' ? 'Review & Escalate' : 'Categorize & Assign'}
                </Link>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  };

  return (
    <div>
      <h2 className="text-3xl font-bold mb-6 text-gray-800">Action Required Queue</h2>

      {/* Tab Navigation */}
      <div className="flex border-b mb-6">
        <button
          onClick={() => setActiveTab('sla')}
          className={`py-2 px-4 font-medium ${activeTab === 'sla' ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-gray-500'}`}
        >
          SLA Breaches
        </button>
        <button
          onClick={() => setActiveTab('manual')}
          className={`py-2 px-4 font-medium ${activeTab === 'manual' ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-gray-500'}`}
        >
          Manual Review
        </button>
      </div>

      {/* Table Container */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {renderTable()}
      </div>
    </div>
  );
};

export default ActionRequiredPage;