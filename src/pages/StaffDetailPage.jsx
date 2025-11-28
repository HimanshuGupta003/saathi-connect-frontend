import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api/index.js';

// --- Reusable Icon Components ---
const LocationIcon = () => <svg className="w-4 h-4 text-gray-500" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 20l-4.95-5.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" /></svg>;
const PhoneIcon = () => <svg className="w-4 h-4 text-gray-500" fill="currentColor" viewBox="0 0 20 20"><path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" /></svg>;
const EmailIcon = () => <svg className="w-4 h-4 text-gray-500" fill="currentColor" viewBox="0 0 20 20"><path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" /><path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" /></svg>;

// --- NEW: Self-contained Circular Progress Component (No external library needed) ---
const SimpleCircularProgress = ({ percentage, text, color = '#22c55e' }) => {
    const radius = 40;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference - (percentage / 100) * circumference;

    return (
        <div className="relative flex items-center justify-center" style={{ width: 100, height: 100 }}>
            <svg className="w-full h-full" viewBox="0 0 100 100">
                {/* Background circle */}
                <circle
                    className="text-gray-200"
                    strokeWidth="10"
                    stroke="currentColor"
                    fill="transparent"
                    r={radius}
                    cx="50"
                    cy="50"
                />
                {/* Foreground circle */}
                <circle
                    strokeWidth="10"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    strokeLinecap="round"
                    stroke={color}
                    fill="transparent"
                    r={radius}
                    cx="50"
                    cy="50"
                    style={{ transform: 'rotate(-90deg)', transformOrigin: '50% 50%', transition: 'stroke-dashoffset 0.5s ease 0s' }}
                />
            </svg>
            <span className="absolute text-xl font-bold text-gray-700">{text}</span>
        </div>
    );
};


const StaffDetailPage = () => {
    const { staffId } = useParams();
    const [details, setDetails] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                const response = await api.get(`/users/staff/${staffId}`);
                setDetails(response.data);
            } catch (error) {
                console.error("Failed to fetch staff details:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchDetails();
    }, [staffId]);

    if (loading) return <div className="text-center p-8">Loading staff profile...</div>;
    if (!details) return <div className="text-center p-8 text-red-500">Could not load staff profile.</div>;

    const { staffMember, stats, recentResolved } = details;

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Main Profile Card (Left) */}
                <div className="lg:col-span-2 bg-white rounded-lg shadow-sm p-6">
                    <div className="flex flex-col sm:flex-row items-start gap-6">
                        <img src={`https://i.pravatar.cc/150?u=${staffMember.email}`} alt={staffMember.name} className="w-32 h-32 rounded-full border-4 border-white shadow-md" />
                        <div className="flex-1">
                            <div className="flex items-center gap-3">
                                <h2 className="text-3xl font-bold text-gray-900">{staffMember.name}</h2>
                                <span className="px-3 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">Active</span>
                            </div>
                            <p className="text-gray-600 mt-1">{staffMember.department?.name || 'No Department Assigned'}</p>
                            <div className="flex items-center gap-2 mt-2 text-sm text-yellow-500">
                                ★★★★★ <span className="text-gray-500">(133 reviews)</span>
                            </div>
                            <div className="mt-4 space-y-2 text-sm">
                                <p className="flex items-center gap-3"><LocationIcon /> Kolkata, Westbengal</p>
                                <p className="flex items-center gap-3"><PhoneIcon /> +91 9876543210</p>
                                <p className="flex items-center gap-3"><EmailIcon /> {staffMember.email}</p>
                            </div>
                            <p className="text-gray-700 mt-4 text-sm leading-relaxed">
                                The Subhead of the {staffMember.department?.name} acts as a bridge between citizens and the municipal authority, ensuring quick resolution of local issues.
                            </p>
                            <div className="mt-6 flex items-center gap-4">
                                <button className="bg-red-500 text-white font-semibold px-6 py-2 rounded-lg shadow-sm hover:bg-red-600">Private Chat</button>
                                <button className="border border-gray-300 text-gray-700 font-semibold px-6 py-2 rounded-lg hover:bg-gray-100">Report</button>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Achievements Card (Right) */}
                <div className="bg-blue-600 text-white rounded-lg shadow-sm p-6">
                    <h3 className="text-xl font-bold mb-4">🏆 Achievements</h3>
                    <ul className="space-y-3 text-sm">
                        <li className="flex items-start gap-3"><span className="text-yellow-300 mt-1">●</span><div><strong>Gold Performer</strong><p className="opacity-80">For resolving complaints within SLA.</p></div></li>
                        <li className="flex items-start gap-3"><span className="text-yellow-300 mt-1">●</span><div><strong>Community Hero</strong><p className="opacity-80">Recognized for actively engaging with citizens.</p></div></li>
                        <li className="flex items-start gap-3"><span className="text-yellow-300 mt-1">●</span><div><strong>Fast Responder</strong><p className="opacity-80">Award for achieving the quickest response time.</p></div></li>
                    </ul>
                </div>
            </div>

            {/* Status & Recent Resolved */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                 {/* Status Section */}
                <div className="bg-white rounded-lg shadow-sm p-6">
                    <h3 className="text-xl font-bold mb-6">Status</h3>
                    <div className="flex justify-around text-center">
                        <div>
                            <SimpleCircularProgress percentage={75} text="75%" color="#3b82f6" />
                            <p className="mt-2 text-sm font-medium text-gray-600">Total Listing</p>
                            <p className="text-lg font-bold">{stats.totalListing}</p>
                        </div>
                        <div>
                            <SimpleCircularProgress percentage={90} text="90%" color="#22c55e" />
                            <p className="mt-2 text-sm font-medium text-gray-600">Total Resolved</p>
                            <p className="text-lg font-bold">{stats.totalResolved}</p>
                        </div>
                        <div>
                            <SimpleCircularProgress percentage={77} text="77%" color="#f97316" />
                            <p className="mt-2 text-sm font-medium text-gray-600">Participation</p>
                            <p className="text-lg font-bold">{stats.totalParticipation}</p>
                        </div>
                    </div>
                </div>
                
                {/* Recent Resolved Section */}
                <div className="lg:col-span-2 bg-white rounded-lg shadow-sm p-6">
                    <h3 className="text-xl font-bold mb-4">Recent Resolved</h3>
                    <ul className="space-y-4">
                        {recentResolved.length > 0 ? recentResolved.map(report => (
                            <li key={report._id} className="text-sm border-b pb-2">
                                <p className="font-semibold text-gray-800">Problem: {report.category} near {report.address?.street}</p>
                                <p className="text-gray-600">Resolution: Fixed within 24 hours by Sub-head team.</p>
                                <p className="text-gray-500 italic mt-1">"Quick response, very satisfied!"</p>
                            </li>
                        )) : (
                            <p className="text-gray-500">No recently resolved reports found for this subhead.</p>
                        )}
                    </ul>
                </div>
            </div>
        </div>
    );
};

export default StaffDetailPage;

