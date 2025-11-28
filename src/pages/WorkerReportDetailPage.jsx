import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import StatusTag from '../components/StatusTag';

const WorkerReportDetailPage = () => {
  const { reportId } = useParams();
  const navigate = useNavigate();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  
  // State for the resolution form
  const [status, setStatus] = useState('InProgress');
  const [notes, setNotes] = useState('');
  const [proofImage, setProofImage] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const response = await api.get(`/reports/${reportId}`);
        setReport(response.data);
        setStatus(response.data.status); // Set initial status
      } catch (error) {
        console.error("Failed to fetch report:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, [reportId]);

  const handleGetDirections = () => {
      if (!report?.location?.coordinates) return;
      const [lng, lat] = report.location.coordinates;
      // This URL works on both desktop and mobile to open Google Maps
      window.open(`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`);
  };

  const handleSubmitUpdate = async () => {
    if (status === 'Resolved' && !proofImage) {
        return alert('Please upload a proof of work photo to resolve the task.');
    }
    setIsSubmitting(true);

    const formData = new FormData();
    if (proofImage) {
        formData.append('proofImage', proofImage);
    }
    formData.append('status', status);
    formData.append('notes', notes);

    try {
      // Your backend needs to be updated to handle a 'status' field from this endpoint
      await api.patch(`/reports/${reportId}/status`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      alert('Task updated successfully!');
      navigate('/worker/dashboard');
    } catch (error) {
      alert('Failed to update task. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) return <div className="p-6">Loading task details...</div>;
  if (!report) return <div className="p-6">Task not found.</div>;

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Section 1: Location & Navigation */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <p className="text-2xl font-bold text-gray-800">{report.address?.street || 'Address not available'}</p>
        <button onClick={handleGetDirections} className="mt-4 w-full bg-blue-500 text-white py-3 rounded-md hover:bg-blue-600 font-bold text-lg">
          Get Directions
        </button>
      </div>

      {/* Section 2: Evidence */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-xl font-bold mb-4">Citizen's Report</h3>
        <img src={report.imageUrl} alt="Citizen's report" className="w-full h-80 object-cover rounded-md mb-4" />
        <p className="text-gray-700">{report.description}</p>
      </div>

      {/* Section 3: Action Center */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h3 className="text-xl font-bold mb-4">Complete This Task</h3>
        <div className="space-y-4">
          <div>
            <label className="block font-medium">Update Status</label>
            <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full p-2 border rounded-md">
                <option value="AssignedToWorker">Assigned</option>
                <option value="InProgress">In Progress</option>
                <option value="Resolved">Resolved</option>
            </select>
          </div>
          <div>
            <label className="block font-medium">Add Notes (Optional)</label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows="3" className="w-full p-2 border rounded-md"></textarea>
          </div>
          <div>
            <label className="block font-medium">Upload 'After' Photo*</label>
            <input type="file" onChange={(e) => setProofImage(e.target.files[0])} className="w-full p-2 border rounded-md" />
            {proofImage && <p className="text-sm text-gray-500 mt-2">Selected: {proofImage.name}</p>}
          </div>
          <button onClick={handleSubmitUpdate} disabled={isSubmitting} className="w-full bg-green-600 text-white py-3 rounded-md hover:bg-green-700 disabled:bg-gray-400 font-bold text-lg">
            {isSubmitting ? 'Submitting...' : 'Submit Update'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default WorkerReportDetailPage;
