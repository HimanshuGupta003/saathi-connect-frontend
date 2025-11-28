import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/index.js';
import StatusTag from '../components/StatusTag.jsx';
import socket from '../socket'; // Your socket client import
import toast from 'react-hot-toast'; // <-- 1. IMPORT THE TOAST FUNCTION


const AllReportsPage = () => {
    const [reports, setReports] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filters, setFilters] = useState({
        status: '',
        priority: '',
        category: '',
        assignedDepartment: '',
        date: ''
    });

    // --- DATA FETCHING ---

    // Fetch departments once on component mount for the filter dropdown
    useEffect(() => {
        const fetchDepartments = async () => {
            try {
                const response = await api.get('/departments');
                setDepartments(response.data);
            } catch (error) {
                console.error("Failed to fetch departments:", error);
            }
        };
        fetchDepartments();
    }, []);

    // --- CHANGE 1: DEFINE fetchReports AT THE TOP LEVEL using useCallback ---
    // This function is now memoized and won't be recreated on every render unless 'filters' changes.
    const fetchReports = useCallback(async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();
            Object.entries(filters).forEach(([key, value]) => {
                if (value) {
                    params.append(key, value);
                }
            });
            const response = await api.get(`/reports/all?${params.toString()}`);
            setReports(response.data);
        } catch (error) {
            console.error("Failed to fetch reports:", error);
        } finally {
            setLoading(false);
        }
    }, [filters]); // Dependency is filters

    // --- CHANGE 2: SIMPLIFY the useEffect for fetching data when filters change ---
    // This hook now correctly uses the memoized 'fetchReports' function.
    useEffect(() => {
        // Debounce the fetch call
        const handler = setTimeout(() => {
            fetchReports();
        }, 300); // Wait 300ms after user stops typing

        return () => {
            clearTimeout(handler);
        };
    }, [fetchReports]); // This now correctly depends on the memoized function

    // --- CHANGE 3: ADD a SEPARATE useEffect for handling the socket connection ---
    // This keeps the logic clean and separated.
    useEffect(() => {
        const newReportHandler = (newReportData) => {
            console.log('New report received!', newReportData);
            
            // 1. Show the visual notification 🔥
            toast.success(`New report submitted: ${newReportData.category}`);

            // 2. Refresh the data in the table ✨
            fetchReports();
        };

        socket.on('newReport', newReportHandler);

        return () => {
            socket.off('newReport', newReportHandler);
        };
    }, [fetchReports]); // Dependency is corrects


    // --- EVENT HANDLERS ---
    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters(prev => ({ ...prev, [name]: value }));
    };

    // --- RENDER (No changes needed below this line) ---
    return (
      <div className="flex flex-col h-full">
            {/* Fixed Header Section */}
            <div className="bg-white rounded-lg shadow-sm p-6 flex-shrink-0">
                <div className="flex items-center justify-between">
                    <div>
                        <h2 className="text-2xl font-bold text-gray-800 flex items-center">
                            Overall Report Management
                            <span className="ml-3 bg-red-500 text-white text-xs px-2 py-1 rounded-full font-medium">
                                {reports.length} Reports
                            </span>
                        </h2>
                        <p className="text-gray-600 text-sm mt-1">Comprehensive view of all municipal reports and their status</p>
                    </div>
                </div>
            </div>

            {/* Fixed Filter Section */}
            <div className="bg-white rounded-lg shadow-sm p-6 mt-6 flex-shrink-0">
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                    <input
                        type="text"
                        name="category"
                        placeholder="Search category..."
                        value={filters.category}
                        onChange={handleFilterChange}
                        className="border border-gray-300 rounded-lg px-4 py-2 text-sm w-full"
                    />
                    <select 
                        name="priority" 
                        value={filters.priority} 
                        onChange={handleFilterChange} 
                        className="border border-gray-300 rounded-lg px-4 py-2 text-sm bg-white w-full"
                    >
                        <option value="">All Priorities</option>
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                        <option value="Critical">Critical</option>
                    </select>
                    <select 
                        name="status" 
                        value={filters.status} 
                        onChange={handleFilterChange} 
                        className="border border-gray-300 rounded-lg px-4 py-2 text-sm bg-white w-full"
                    >
                        <option value="">All Statuses</option>
                        <option value="Pending">Pending</option>
                        <option value="AssignedToDept">Assigned to Dept</option>
                        <option value="AssignedToWorker">Assigned to Worker</option>
                        <option value="Resolved">Resolved</option>
                        <option value="Rejected">Rejected</option>
                    </select>
                    <select 
                        name="assignedDepartment"
                        value={filters.assignedDepartment}
                        onChange={handleFilterChange}
                        className="border border-gray-300 rounded-lg px-4 py-2 text-sm bg-white w-full"
                    >
                        <option value="">All Departments</option>
                        {departments.map(dept => (
                            <option key={dept._id} value={dept._id}>{dept.name}</option>
                        ))}
                    </select>
                    <input
                        type="date"
                        name="date"
                        value={filters.date}
                        onChange={handleFilterChange}
                        className="border border-gray-300 rounded-lg px-4 py-2 text-sm w-full"
                    />
                </div>
            </div>

            {/* Scrollable Reports Table */}
            <div className="bg-white rounded-lg shadow-sm mt-6 flex-1 flex flex-col min-h-0">
                <div className="flex-1 overflow-auto">
                    <table className="w-full">
                        <thead className="bg-gray-800 text-white text-sm sticky top-0">
                            <tr>
                                <th className="py-3 px-4 text-left font-medium">Category</th>
                                <th className="py-3 px-4 text-left font-medium">Department</th>
                                <th className="py-3 px-4 text-left font-medium">Priority</th>
                                <th className="py-3 px-4 text-left font-medium">Status</th>
                                <th className="py-3 px-4 text-left font-medium">Submitted On</th>
                                <th className="py-3 px-4 text-left font-medium">Action</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                            {loading ? (
                                <tr><td colSpan="6" className="text-center py-8 text-gray-500">Loading reports...</td></tr>
                            ) : reports.length > 0 ? (
                                reports.map(report => (
                                    <tr key={report._id} className="hover:bg-gray-50">
                                        <td className="py-3 px-4 font-medium">{report.category}</td>
                                        <td className="py-3 px-4">{report.assignedDepartment?.name || 'N/A'}</td>
                                        <td className="py-3 px-4"><StatusTag text={report.priority} /></td>
                                        <td className="py-3 px-4"><StatusTag text={report.status} /></td>
                                        <td className="py-3 px-4 text-sm">{new Date(report.createdAt).toLocaleDateString()}</td>
                                        <td className="py-3 px-4">
                                            <Link 
                                                to={`/admin/reports/${report._id}`} 
                                                className="inline-flex items-center text-gray-600 hover:text-gray-900 transition-colors"
                                            >
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
                                                </svg>
                                                <span className="ml-1 text-sm">view</span>
                                            </Link>
                                        </td>
                                    </tr>
                                ))
                            ) : (
                                <tr><td colSpan="6" className="text-center py-8 text-gray-500">No reports found matching your criteria.</td></tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AllReportsPage;