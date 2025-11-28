import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import StatusTag from '../components/StatusTag';

const ManagementPage = () => {
    // --- STATE MANAGEMENT ---
    const [departments, setDepartments] = useState([]);
    const [staff, setStaff] = useState([]);
    const [loading, setLoading] = useState(true);

    // Single state for managing modals to avoid multiple open modals
    const [modal, setModal] = useState({ type: null, data: null }); 

    // Form state for creating/editing departments and staff
    const [deptFormData, setDeptFormData] = useState({ name: '', categories: '' });
    const [staffFormData, setStaffFormData] = useState({ name: '', email: '', password: '', role: 'subhead', departmentId: '' });

    // State for filters
    const [departmentFilter, setDepartmentFilter] = useState('all');
    const [statusFilter, setStatusFilter] = useState('all'); // 'all', 'assigned', 'unassigned'

    const navigate = useNavigate();

    // --- DATA FETCHING ---
    const fetchData = async () => {
        // No need to set loading to true here, handled by initial load
        try {
            const [deptRes, staffRes] = await Promise.all([
                api.get('/departments'),
                api.get('/admin/staff'),
            ]);
            setDepartments(deptRes.data);
            setStaff(staffRes.data);
        } catch (error) {
            console.error("Failed to fetch management data:", error);
        } finally {
            if (loading) setLoading(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // --- MEMOIZED DATA for performance ---
    const subheads = useMemo(() => staff.filter(s => s.role === 'subhead'), [staff]);

    const filteredSubheads = useMemo(() => {
        return subheads.filter(subhead => {
            const departmentMatch = departmentFilter === 'all' || subhead.department?._id === departmentFilter;
            const statusMatch = statusFilter === 'all' || (statusFilter === 'assigned' && subhead.department) || (statusFilter === 'unassigned' && !subhead.department);
            return departmentMatch && statusMatch;
        });
    }, [subheads, departmentFilter, statusFilter]);

    // --- MODAL HANDLERS ---
    const openModal = (type, data = null) => {
        setModal({ type, data });
        // Pre-fill forms if editing
        if (type === 'editDepartment' && data) {
            setDeptFormData({ name: data.name, categories: data.categories.join(', ') });
        }
        if (type === 'editSubhead' && data) {
            setStaffFormData({ name: data.name, email: data.email, password: '', departmentId: data.department?._id || '' });
        }
    };

    const closeModal = () => {
        setModal({ type: null, data: null });
        // Reset forms
        setDeptFormData({ name: '', categories: '' });
        setStaffFormData({ name: '', email: '', password: '', role: 'subhead', departmentId: '' });
    };

    // --- API ACTION HANDLERS ---
    const handleDepartmentSubmit = async (e) => {
        e.preventDefault();
        const categoriesArray = deptFormData.categories.split(',').map(cat => cat.trim()).filter(Boolean);
        const payload = { name: deptFormData.name, categories: categoriesArray };
        
        try {
            if (modal.type === 'editDepartment') {
                await api.put(`/departments/${modal.data._id}`, payload);
                alert('Department updated successfully!');
            } else {
                await api.post('/departments', payload);
                alert('Department created successfully!');
            }
            closeModal();
            fetchData();
        } catch (error) {
            alert(`Operation failed: ${error.response?.data?.message || 'Server error'}`);
        }
    };

    const handleDeleteDepartment = async (deptId) => {
        if (!window.confirm('Are you sure? This will fail if staff are still assigned to this department.')) return;
        try {
            await api.delete(`/departments/${deptId}`);
            alert('Department deleted successfully!');
            fetchData();
        } catch (error) {
            alert(`Failed to delete department: ${error.response?.data?.message || 'Server error'}`);
        }
    };

    const handleSubheadSubmit = async (e) => {
        e.preventDefault();
        const payload = { ...staffFormData, role: 'subhead' };
        if (!payload.password) delete payload.password; // Don't send empty password

        try {
            if (modal.type === 'editSubhead') {
                await api.put(`/admin/staff/${modal.data._id}`, payload);
                alert('Subhead updated successfully!');
            } else {
                await api.post('/admin/staff', payload);
                alert('Subhead created successfully!');
            }
            closeModal();
            fetchData();
        } catch (error) {
            alert(`Operation failed: ${error.response?.data?.message || 'Server error'}`);
        }
    };

    const handleDeleteSubhead = async (staffId) => {
        if (!window.confirm('Are you sure you want to delete this subhead?')) return;
        try {
            await api.delete(`/admin/staff/${staffId}`);
            alert('Subhead deleted successfully!');
            fetchData();
        } catch (error) {
            alert(`Failed to delete subhead: ${error.response?.data?.message || 'Server error'}`);
        }
    };
    
    // --- RENDER ---
    if (loading) return (
        <div className="flex items-center justify-center h-64">
            <div className="text-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-500 mx-auto mb-4"></div>
                <p className="text-gray-600 text-lg">Loading management data...</p>
            </div>
        </div>
    );

    return (
      <div className="space-y-8">
            {/* Department Section */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
                <div className="bg-gradient-to-r from-gray-50 to-white p-6 border-b border-gray-200">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <div className="p-2 bg-blue-100 rounded-lg">
                                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/>
                                </svg>
                            </div>
                            <h2 className="text-2xl font-bold text-gray-800">Departments</h2>
                        </div>
                        <button 
                            onClick={() => openModal('createDepartment')} 
                            className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200 transform hover:scale-105 shadow-lg flex items-center space-x-2"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/>
                            </svg>
                            <span>Create Department</span>
                        </button>
                    </div>
                </div>
                <div className="p-6">
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gradient-to-r from-gray-800 to-gray-700 text-white">
                                <tr>
                                    <th className="text-left py-4 px-6 font-semibold tracking-wide">
                                        <div className="flex items-center space-x-2">
                                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                                <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                                            </svg>
                                            <span>Department Name</span>
                                        </div>
                                    </th>
                                    <th className="text-left py-4 px-6 font-semibold tracking-wide">
                                        <div className="flex items-center space-x-2">
                                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                                <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3z"/>
                                            </svg>
                                            <span>Assigned Subhead</span>
                                        </div>
                                    </th>
                                    <th className="text-left py-4 px-6 font-semibold tracking-wide">
                                        <div className="flex items-center space-x-2">
                                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                                <path d="M7 3a1 1 0 000 2h6a1 1 0 100-2H7zM4 7a1 1 0 011-1h10a1 1 0 110 2H5a1 1 0 01-1-1zM2 11a2 2 0 012-2h12a2 2 0 012 2v4a2 2 0 01-2 2H4a2 2 0 01-2-2v-4z"/>
                                            </svg>
                                            <span>Categories</span>
                                        </div>
                                    </th>
                                    <th className="text-left py-4 px-6 font-semibold tracking-wide">
                                        <div className="flex items-center space-x-2">
                                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                                <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z"/>
                                            </svg>
                                            <span>Actions</span>
                                        </div>
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {departments.map((dept, index) => (
                                    <tr key={dept._id} className="hover:bg-gray-50 transition-colors duration-200">
                                        <td className="py-4 px-6">
                                            <div className="font-medium text-gray-900">{dept.name}</div>
                                        </td>
                                        <td className="py-4 px-6">
                                            {dept.subhead?.name ? (
                                                <div className="flex items-center space-x-2">
                                                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                                                        <span className="text-green-600 text-sm font-medium">
                                                            {dept.subhead.name.charAt(0).toUpperCase()}
                                                        </span>
                                                    </div>
                                                    <span className="text-gray-900 font-medium">{dept.subhead.name}</span>
                                                </div>
                                            ) : (
                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600">
                                                    Not Assigned
                                                </span>
                                            )}
                                        </td>
                                        <td className="py-4 px-6">
                                            <div className="flex flex-wrap gap-1">
                                                {dept.categories.slice(0, 3).map((category, idx) => (
                                                    <span key={idx} className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-blue-100 text-blue-700">
                                                        {category}
                                                    </span>
                                                ))}
                                                {dept.categories.length > 3 && (
                                                    <span className="inline-flex items-center px-2 py-1 rounded-md text-xs font-medium bg-gray-100 text-gray-600">
                                                        +{dept.categories.length - 3} more
                                                    </span>
                                                )}
                                            </div>
                                        </td>
                                        <td className="py-4 px-6">
                                            <div className="flex items-center space-x-3">
                                                <button 
                                                    onClick={() => openModal('editDepartment', dept)} 
                                                    className="inline-flex items-center px-3 py-1.5 border border-blue-300 text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-md text-sm font-medium transition-colors duration-200"
                                                >
                                                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                                                    </svg>
                                                    Edit
                                                </button>
                                                <button 
                                                    onClick={() => handleDeleteDepartment(dept._id)} 
                                                    className="inline-flex items-center px-3 py-1.5 border border-red-300 text-red-700 bg-red-50 hover:bg-red-100 rounded-md text-sm font-medium transition-colors duration-200"
                                                >
                                                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                                                    </svg>
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Subheads Section */}
            <div className="bg-white rounded-xl shadow-lg border border-gray-100 overflow-hidden">
                <div className="bg-gradient-to-r from-gray-50 to-white p-6 border-b border-gray-200">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                            <div className="p-2 bg-green-100 rounded-lg">
                                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"/>
                                </svg>
                            </div>
                            <h2 className="text-2xl font-bold text-gray-800">Subheads</h2>
                        </div>
                        <button 
                            onClick={() => openModal('createSubhead')} 
                            className="bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white px-6 py-3 rounded-lg font-medium transition-all duration-200 transform hover:scale-105 shadow-lg flex items-center space-x-2"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/>
                            </svg>
                            <span>Create Subhead</span>
                        </button>
                    </div>
                </div>
                <div className="p-6">
                    <div className="flex items-center space-x-4 mb-6">
                        <div className="flex items-center space-x-2">
                            <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z"/>
                            </svg>
                            <select 
                                value={departmentFilter} 
                                onChange={e => setDepartmentFilter(e.target.value)} 
                                className="border border-gray-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                            >
                                <option value="all">All Departments</option>
                                {departments.map(d => <option key={d._id} value={d._id}>{d.name}</option>)}
                            </select>
                        </div>
                        <div className="flex items-center space-x-2">
                            <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                            </svg>
                            <select 
                                value={statusFilter} 
                                onChange={e => setStatusFilter(e.target.value)} 
                                className="border border-gray-300 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
                            >
                                <option value="all">All Statuses</option>
                                <option value="assigned">Assigned</option>
                                <option value="unassigned">Unassigned</option>
                            </select>
                        </div>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-gradient-to-r from-gray-800 to-gray-700 text-white">
                                <tr>
                                    <th className="text-left py-4 px-6 font-semibold tracking-wide">
                                        <div className="flex items-center space-x-2">
                                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                                <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3z"/>
                                            </svg>
                                            <span>Name</span>
                                        </div>
                                    </th>
                                    <th className="text-left py-4 px-6 font-semibold tracking-wide">
                                        <div className="flex items-center space-x-2">
                                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                                <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z"/>
                                                <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z"/>
                                            </svg>
                                            <span>Email</span>
                                        </div>
                                    </th>
                                    <th className="text-left py-4 px-6 font-semibold tracking-wide">
                                        <div className="flex items-center space-x-2">
                                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                                <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                                            </svg>
                                            <span>Assigned Department</span>
                                        </div>
                                    </th>
                                    <th className="text-left py-4 px-6 font-semibold tracking-wide">
                                        <div className="flex items-center space-x-2">
                                            <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                                                <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z"/>
                                            </svg>
                                            <span>Actions</span>
                                        </div>
                                    </th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {filteredSubheads.map((subhead, index) => (
                                    <tr key={subhead._id} className="hover:bg-gray-50 transition-colors duration-200">
                                        <td className="py-4 px-6">
                                            <div className="flex items-center space-x-3">
                                                <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-blue-600 rounded-full flex items-center justify-center">
                                                    <span className="text-white font-semibold text-sm">
                                                        {subhead.name.charAt(0).toUpperCase()}
                                                    </span>
                                                </div>
                                                <div className="font-medium text-gray-900">{subhead.name}</div>
                                            </div>
                                        </td>
                                        <td className="py-4 px-6">
                                            <div className="text-gray-600">{subhead.email}</div>
                                        </td>
                                        <td className="py-4 px-6">
                                            {subhead.department?.name ? (
                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                                                    <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                                        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"/>
                                                    </svg>
                                                    {subhead.department.name}
                                                </span>
                                            ) : (
                                                <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                                                    <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20">
                                                        <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd"/>
                                                    </svg>
                                                    Not Assigned
                                                </span>
                                            )}
                                        </td>
                                        <td className="py-4 px-6">
                                            <div className="flex items-center space-x-3">
                                                <button 
                                                    onClick={() => openModal('editSubhead', subhead)} 
                                                    className="inline-flex items-center px-3 py-1.5 border border-blue-300 text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-md text-sm font-medium transition-colors duration-200"
                                                >
                                                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                                                    </svg>
                                                    Edit
                                                </button>
                                                <button 
                                                    onClick={() => handleDeleteSubhead(subhead._id)} 
                                                    className="inline-flex items-center px-3 py-1.5 border border-red-300 text-red-700 bg-red-50 hover:bg-red-100 rounded-md text-sm font-medium transition-colors duration-200"
                                                >
                                                    <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                                                    </svg>
                                                    Delete
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                               ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Modals for Create/Edit Department */}
            {(modal.type === 'createDepartment' || modal.type === 'editDepartment') && (
                <div className="fixed inset-0 bg-white/10 backdrop-blur-md flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-auto overflow-hidden border border-white/20">
                        <div className="bg-gradient-to-r from-blue-600 to-blue-700 p-6">
                            <h3 className="text-2xl font-bold text-white flex items-center">
                                <svg className="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/>
                                </svg>
                                {modal.type === 'editDepartment' ? 'Edit' : 'Create'} Department
                            </h3>
                        </div>
                        <form onSubmit={handleDepartmentSubmit} className="p-6 space-y-6">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Department Name</label>
                                <input 
                                    type="text" 
                                    name="name" 
                                    placeholder="Enter department name" 
                                    value={deptFormData.name} 
                                    onChange={e => setDeptFormData({...deptFormData, name: e.target.value})} 
                                    required 
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors" 
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Categories</label>
                                <textarea 
                                    name="categories" 
                                    placeholder="Enter categories, separated by commas (e.g., Pothole Repair, Road Maintenance)" 
                                    value={deptFormData.categories} 
                                    onChange={e => setDeptFormData({...deptFormData, categories: e.target.value})} 
                                    required 
                                    rows="4" 
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none"
                                ></textarea>
                            </div>
                            <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                                <button 
                                    type="button" 
                                    onClick={closeModal} 
                                    className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button 
                                    type="submit" 
                                    className="px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg font-medium hover:from-blue-700 hover:to-blue-800 transition-all transform hover:scale-105 shadow-lg"
                                >
                                    {modal.type === 'editDepartment' ? 'Update' : 'Create'} Department
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
            
            {/* Modals for Create/Edit Subhead */}
            {(modal.type === 'createSubhead' || modal.type === 'editSubhead') && (
                 <div className="fixed inset-0 bg-white/10 backdrop-blur-md flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-auto overflow-hidden border border-white/20">
                        <div className="bg-gradient-to-r from-green-600 to-green-700 p-6">
                            <h3 className="text-2xl font-bold text-white flex items-center">
                                <svg className="w-6 h-6 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197m13.5-9a2.5 2.5 0 11-5 0 2.5 2.5 0 015 0z"/>
                                </svg>
                                {modal.type === 'editSubhead' ? 'Edit' : 'Create'} Subhead
                            </h3>
                        </div>
                        <form onSubmit={handleSubheadSubmit} className="p-6 space-y-6">
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
                                <input 
                                    type="text" 
                                    name="name" 
                                    placeholder="Enter full name" 
                                    value={staffFormData.name} 
                                    onChange={e => setStaffFormData({...staffFormData, name: e.target.value})} 
                                    required 
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors" 
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Email Address</label>
                                <input 
                                    type="email" 
                                    name="email" 
                                    placeholder="Enter email address" 
                                    value={staffFormData.email} 
                                    onChange={e => setStaffFormData({...staffFormData, email: e.target.value})} 
                                    required 
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors" 
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">
                                    {modal.type === 'editSubhead' ? 'New Password (Optional)' : 'Password'}
                                </label>
                                <input 
                                    type="password" 
                                    name="password" 
                                    placeholder={modal.type === 'editSubhead' ? 'Leave blank to keep current password' : 'Enter password'} 
                                    onChange={e => setStaffFormData({...staffFormData, password: e.target.value})} 
                                    required={modal.type === 'createSubhead'} 
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors" 
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-semibold text-gray-700 mb-2">Assign to Department</label>
                                <select 
                                    name="departmentId" 
                                    value={staffFormData.departmentId} 
                                    onChange={e => setStaffFormData({...staffFormData, departmentId: e.target.value})} 
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-colors bg-white"
                                >
                                    <option value="">No Department (Optional)</option>
                                    {departments.map(dept => (
                                        <option key={dept._id} value={dept._id}>{dept.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
                                <button 
                                    type="button" 
                                    onClick={closeModal} 
                                    className="px-6 py-3 bg-gray-100 text-gray-700 rounded-lg font-medium hover:bg-gray-200 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button 
                                    type="submit" 
                                    className="px-6 py-3 bg-gradient-to-r from-green-600 to-green-700 text-white rounded-lg font-medium hover:from-green-700 hover:to-green-800 transition-all transform hover:scale-105 shadow-lg"
                                >
                                    {modal.type === 'editSubhead' ? 'Update' : 'Create'} Subhead
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
      </div>
    );
};

export default ManagementPage;

