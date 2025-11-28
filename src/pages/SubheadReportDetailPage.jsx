import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import api from '../api';
import { useAuthStore } from '../store/authStore';
import JourneyTracker from '../components/reports/JourneyTracker';
import StatusTag from '../components/StatusTag';
import toast from 'react-hot-toast'; // --- IMPORT TOAST ---

const SubheadReportDetailPage = () => {
  const { reportId } = useParams();
  const { user } = useAuthStore();
  const navigate = useNavigate();
  
  const [report, setReport] = useState(null);
  const [workers, setWorkers] = useState([]);
  const [assignedWorkerId, setAssignedWorkerId] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPageData = async () => {
      setLoading(true);
      try {
        const deptId = user.department?._id || user.department;
        const [reportRes, workersRes] = await Promise.all([
          api.get(`/reports/${reportId}`),
          api.get(`/admin/staff?departmentId=${deptId}`)
        ]);
        setReport(reportRes.data);
        setWorkers(workersRes.data.filter(s => s.role === 'worker'));
        setAssignedWorkerId(reportRes.data.assignedWorker?._id || '');
      } catch (error) {
        console.error("Failed to load data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchPageData();
  }, [reportId, user.department]);
  
  const handleAssignWorker = async () => {
    if (!assignedWorkerId) return alert('Please select a worker.');
    try {
        await api.patch(`/reports/${reportId}/assign`, { workerId: assignedWorkerId });
        // --- THIS IS THE FIX: Show an instant success toast ---
        toast.success('Worker assigned successfully!');
        navigate('/subhead/dashboard');
    } catch (error) {
        toast.error('Failed to assign worker.');
    }
  };

  if (loading) return <div className="p-6">Loading...</div>;
  if (!report) return <div className="p-6">Report not found.</div>;
  
  const position = report.location.coordinates ? [report.location.coordinates[1], report.location.coordinates[0]] : null;

  return (
    <div>
       <button onClick={() => navigate(-1)} className="mb-6 text-indigo-600 font-semibold hover:underline">
         &larr; Back to Dashboard
       </button>
       <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
         <div className="lg:col-span-2 space-y-6">
           <div className="bg-white p-6 rounded-lg shadow-md">
             <h2 className="text-2xl font-bold mb-4">Citizen Report</h2>
             <img src={report.imageUrl} alt="Report" className="w-full max-h-96 object-cover rounded-md mb-4" />
             <p className="text-gray-700 mb-4">{report.description}</p>
              <div className="flex flex-wrap gap-4">
                <StatusTag text={report.status} />
                <StatusTag text={report.priority} />
              </div>
           </div>
           {position && (
             <div className="bg-white p-6 rounded-lg shadow-md">
               <h3 className="text-xl font-bold mb-4">Location</h3>
               <div style={{ height: '300px', width: '100%' }}>
                   <MapContainer center={position} zoom={15} style={{ height: '100%', width: '100%' }}>
                       <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                       <Marker position={position}></Marker>
                   </MapContainer>
               </div>
             </div>
           )}
           <div className="bg-white p-6 rounded-lg shadow-md">
               <h3 className="text-xl font-bold mb-4">Progress Timeline</h3>
               <JourneyTracker history={report.history} />
           </div>
         </div>
         <div className="bg-white p-6 rounded-lg shadow-md h-fit">
           <h3 className="text-xl font-bold mb-4">Managerial Action Center</h3>
           <div>
             <label className="block font-medium text-sm text-gray-600 mb-1">Assign to Worker</label>
             <select 
               value={assignedWorkerId} 
               onChange={(e) => setAssignedWorkerId(e.target.value)}
               className="w-full p-2 border rounded-md"
             >
               <option value="">Select a Worker</option>
               {workers.map(worker => (
                 <option key={worker._id} value={worker._id}>
                   {worker.name} ({worker.activeTasks > 0 ? `${worker.activeTasks} Active Tasks` : 'Available'})
                 </option>
               ))}
             </select>
             <button onClick={handleAssignWorker} className="mt-4 w-full bg-indigo-600 text-white py-2 rounded-md hover:bg-indigo-700">
               Assign Worker
             </button>
           </div>
         </div>
       </div>
    </div>
  );
};
export default SubheadReportDetailPage;
