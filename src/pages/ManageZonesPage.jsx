import React, { useState, useEffect } from 'react';
import api from '../api';

const ManageZonesPage = () => {
    const [zones, setZones] = useState([]);
    const [zoneName, setZoneName] = useState('');
    const [geometry, setGeometry] = useState('');

    const fetchZones = async () => {
        try {
            const res = await api.get('/zones');
            setZones(res.data);
        } catch (error) {
            console.error("Failed to fetch zones:", error);
        }
    };

    useEffect(() => {
        fetchZones();
    }, []);

    const handleCreateZone = async (e) => {
        e.preventDefault();
        try {
            const parsedGeometry = JSON.parse(geometry);
            await api.post('/super-admin/zones', { name: zoneName, geometry: parsedGeometry });
            alert('Zone created successfully!');
            setZoneName('');
            setGeometry('');
            fetchZones(); // Refresh the list
        } catch (error) {
            alert(`Failed to create zone: ${error.response?.data?.message || 'Invalid GeoJSON format'}`);
        }
    };

    return (
        <div>
            <h2 className="text-3xl font-bold mb-6 text-gray-800">Manage Zones</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Create Zone Form */}
                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h3 className="text-xl font-bold mb-4">Create New Zone</h3>
                    <form onSubmit={handleCreateZone} className="space-y-4">
                        <div>
                            <label className="block font-medium">Zone Name</label>
                            <input
                                type="text"
                                value={zoneName}
                                onChange={(e) => setZoneName(e.target.value)}
                                required
                                className="w-full mt-1 p-2 border rounded-md"
                                placeholder="e.g., Jalandhar District"
                            />
                        </div>
                        <div>
                            <label className="block font-medium">GeoJSON Geometry (Polygon)</label>
                            <textarea
                                value={geometry}
                                onChange={(e) => setGeometry(e.target.value)}
                                required
                                rows="8"
                                className="w-full mt-1 p-2 border rounded-md font-mono text-sm"
                                placeholder='{ "type": "Polygon", "coordinates": [[ [lng1, lat1], [lng2, lat2], ... ]]}'
                            ></textarea>
                        </div>
                        <button type="submit" className="w-full bg-indigo-600 text-white py-2 rounded-md hover:bg-indigo-700">
                            Create Zone
                        </button>
                    </form>
                </div>

                {/* Existing Zones List */}
                <div className="bg-white p-6 rounded-lg shadow-md">
                    <h3 className="text-xl font-bold mb-4">Existing Zones</h3>
                    <ul className="space-y-2">
                        {zones.map(zone => (
                            <li key={zone._id} className="p-3 bg-gray-100 rounded-md">{zone.name}</li>
                        ))}
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default ManageZonesPage;