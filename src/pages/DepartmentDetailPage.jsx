import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../api';
import StatusTag from '../components/StatusTag';

const DepartmentDetailPage = () => {
  const { departmentId } = useParams();
  const navigate = useNavigate();
  const [department, setDepartment] = useState(null);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('resolved'); // 'resolved' or 'pending'

  useEffect(() => {
    const fetchPageData = async () => {
      setLoading(true);
      try {
        // Determine the status filter based on the active tab
        let statusQuery;
        if (activeTab === 'resolved') {
          statusQuery = 'status=Resolved';
        } else {
          // Build a query for all statuses that are NOT resolved or rejected
          statusQuery = 'status[$nin][]=Resolved&status[$nin][]=Rejected';
        }


        // 1. Create a parameters object for the API call.
        const reportParams = {
          assignedDepartment: departmentId,
        };

        // 1. Build the base URL for the reports endpoint.
        let reportsUrl = `/reports/all?assignedDepartment=${encodeURIComponent(departmentId)}`;

        if (activeTab === 'resolved') {
          reportsUrl += '&status=Resolved';
        } else {
          // use array syntax so backend receives { status: { $nin: ['Resolved','Rejected'] } }
          reportsUrl += '&status[$nin][]=Resolved&status[$nin][]=Rejected';
        }

        const [deptRes, reportsRes] = await Promise.all([
          api.get(`/departments/${departmentId}`),
          api.get(reportsUrl),
        ]);
        // --- END OF CORRECTION ---

        setDepartment(deptRes.data);
        setReports(reportsRes.data);
      } catch (error) {
        console.error("Failed to fetch department data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchPageData();
  }, [departmentId, activeTab]); // Re-fetch when the ID or tab changes

  const renderTable = () => {
    if (loading) return <p className="text-center py-4">Loading reports...</p>;
    if (reports.length === 0) return <p className="text-center py-4">No {activeTab} reports found for this department.</p>;

    return (
      <table className="min-w-full bg-white">
        <thead className="bg-gray-800 text-white">
          <tr>
            <th className="py-3 px-4 text-left">Category</th>
            <th className="py-3 px-4 text-left">Priority</th>
            <th className="py-3 px-4 text-left">Submitted On</th>
            <th className="py-3 px-4 text-left">Actions</th>
          </tr>
        </thead>
        <tbody className="text-gray-700">
          {reports.map(report => (
            <tr key={report._id} className="border-b border-gray-200 hover:bg-gray-100">
              <td className="py-3 px-4">{report.category}</td>
              <td className="py-3 px-4"><StatusTag text={report.priority} /></td>
              <td className="py-3 px-4">{new Date(report.createdAt).toLocaleDateString()}</td>
              <td className="py-3 px-4">
                <Link to={`/admin/reports/${report._id}`} className="text-indigo-600 hover:text-indigo-900 font-semibold">
                  View Details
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
      <button onClick={() => navigate(-1)} className="mb-6 text-indigo-600 font-semibold hover:underline">
        &larr; Back to Dashboard
      </button>
      <h2 className="text-3xl font-bold mb-6 text-gray-800">{department?.name || 'Department'} Details</h2>
      
      <div className="flex border-b mb-6">
        <button
          onClick={() => setActiveTab('resolved')}
          className={`py-2 px-4 font-medium ${activeTab === 'resolved' ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-gray-500'}`}
        >
          Resolved
        </button>
        <button
          onClick={() => setActiveTab('pending')}
          className={`py-2 px-4 font-medium ${activeTab === 'pending' ? 'border-b-2 border-indigo-600 text-indigo-600' : 'text-gray-500'}`}
        >
          Pending
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {renderTable()}
      </div>
    </div>
  );
};

export default DepartmentDetailPage;

