import React, { useState, useEffect } from 'react';
import api from '../api';

const ManageAdminsPage = () => {
    const [zones, setZones] = useState([]);
    const [formData, setFormData] = useState({ name: '', email: '', password: '', zoneId: '' });

    useEffect(() => {
        const fetchZones = async () => {
            try {
                const res = await api.get('/zones');
                setZones(res.data);
                if (res.data.length > 0) {
                    setFormData(prev => ({ ...prev, zoneId: res.data[0]._id }));
                }
            } catch (error) {
                console.error("Failed to fetch zones:", error);
            }
        };
        fetchZones();
    }, []);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleCreateAdmin = async (e) => {
        e.preventDefault();
        try {
            await api.post('/super-admin/zone-admins', formData);
            alert('Zone Admin created successfully!');
            setFormData({ name: '', email: '', password: '', zoneId: zones[0]?._id || '' }); // Reset form
        } catch (error) {
            alert(`Failed to create admin: ${error.response?.data?.message || 'Server Error'}`);
        }
    };

    return (
        <div>
            <h2 className="text-3xl font-bold mb-6 text-gray-800">Manage Zone Admins</h2>
            <div className="max-w-lg mx-auto bg-white p-8 rounded-lg shadow-md">
                <h3 className="text-xl font-bold mb-6 text-center">Create New Zone Admin</h3>
                <form onSubmit={handleCreateAdmin} className="space-y-4">
                    <div>
                        <label className="block font-medium">Full Name</label>
                        <input
                            type="text" name="name" value={formData.name} onChange={handleInputChange}
                            required className="w-full mt-1 p-2 border rounded-md"
                        />
                    </div>
                    <div>
                        <label className="block font-medium">Email Address</label>
                        <input
                            type="email" name="email" value={formData.email} onChange={handleInputChange}
                            required className="w-full mt-1 p-2 border rounded-md"
                        />
                    </div>
                    <div>
                        <label className="block font-medium">Password</label>
                        <input
                            type="password" name="password" value={formData.password} onChange={handleInputChange}
                            required className="w-full mt-1 p-2 border rounded-md"
                        />
                    </div>
                    <div>
                        <label className="block font-medium">Assign to Zone</label>
                        <select
                            name="zoneId" value={formData.zoneId} onChange={handleInputChange}
                            required className="w-full mt-1 p-2 border rounded-md"
                        >
                            <option value="">Select a Zone</option>
                            {zones.map(zone => (
                                <option key={zone._id} value={zone._id}>{zone.name}</option>
                            ))}
                        </select>
                    </div>
                    <button type="submit" className="w-full bg-indigo-600 text-white py-3 rounded-md hover:bg-indigo-700 font-semibold">
                        Create Admin
                    </button>
                </form>
            </div>
        </div>
    );
};

export default ManageAdminsPage;