## Step 1: Project Foundation & Dependencies
First, we need to install the essential tools for a professional React application and create a clean folder structure.

Install Dependencies: Open your terminal inside your web-app project folder and run this command:

Bash

npm install axios react-router-dom zustand
axios: The best library for making API calls to your backend.

react-router-dom: The standard for handling navigation and pages in React.

zustand: A simple, modern library for managing your application's state (like who is logged in).

----------------------------------------------------------------------------------------------------

## Step 2: Set Up State Management (The App's Brain) 🧠
We'll use Zustand to create a "store." This is a central place to keep track of the Admin's login status, their user data, and the authentication token. This data will be accessible from anywhere in your application.

Create the Auth Store file:

Inside the src/store/ folder, create a new file named authStore.js.

----------------------------------------------------------------------------------------------------

## Step 3: Configure the API Connector (The App's Mouth) 🗣️
Now we'll set up Axios to handle all communication with your backend. We will create a central connector that automatically attaches your authentication token to every request, which is a secure and professional practice.

Create an Environment File:

In the root of your web-app project (outside the src folder), create a new file named .env.

Add your Backend URL to the .env file:

VITE_API_URL=http://localhost:5000/api
This file stores important variables. The VITE_ prefix is required by Vite to make the variable accessible in your frontend code.

Create the API Service File:

Inside src/services/, create a new file named authService.js. This file will contain the functions that make the actual API calls.

Add the Login Function to the Service:

----------------------------------------------------------------------------------------------------
## Step 4: Create the Router & Login Page (The App's Front Door) 🚪
We'll now create the login page and set up the main router for your application. This will be the entry point for all staff.

Enable Routing in Your App:

Open src/main.jsx and wrap your <App /> component with <BrowserRouter>.

Create the Login Page Component:

Inside the src/pages/ folder, create a new file named LoginPage.jsx.

Add the following code for the login page:

----------------------------------------------------------------------------------------------------

Here is the next step. We will bring your dashboard to life by adding interactive charts.

## Step 1: Install a Charting Library
We'll use Recharts, a popular and powerful library that makes it easy to build charts with React components.

Install Recharts: In your terminal, run the following command:

Bash

npm install recharts
## Step 2: Create a Reusable Chart Component
It's a good practice to create a separate component for your chart. This keeps your dashboard code clean and allows you to reuse the chart elsewhere if needed.

Create a new folder: Inside src/components/, create a new folder named charts.

Create the chart file: Inside src/components/charts/, create a new file named CategoryChart.jsx.

Add the following code:

File: src/components/charts/CategoryChart.jsx

JavaScript

import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const CategoryChart = ({ data }) => {
  return (
    // ResponsiveContainer makes the chart adapt to the size of its parent container
    <ResponsiveContainer width="100%" height={300}>
      <BarChart
        data={data}
        margin={{
          top: 5,
          right: 30,
          left: 20,
          bottom: 5,
        }}
      >
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis dataKey="name" />
        <YAxis allowDecimals={false} />
        <Tooltip />
        <Legend />
        <Bar dataKey="count" fill="#8884d8" name="Number of Reports" />
      </BarChart>
    </ResponsiveContainer>
  );
};

export default CategoryChart;
Code Explanation
We are importing various components from recharts that act like building blocks.

<ResponsiveContainer>: Makes the chart automatically resize to fit its container, which is essential for different screen sizes.

<BarChart>: The main wrapper for our bar chart, which takes the data as a prop.

<XAxis> and <YAxis>: These render the horizontal and vertical axes. We tell the X-axis to use the name property from our data objects.

<Tooltip>: This component creates the helpful pop-up that appears when you hover over a bar, showing the exact value.

<Bar>: This component actually draws the bars. We tell it to use the count property from our data objects for the bar height.

## Step 3: Add the Chart to Your Dashboard
Now, let's replace the placeholder on your dashboard with this new, functional chart.

Update the AdminDashboard.jsx file:

File: src/pages/AdminDashboard.jsx

JavaScript

import React, { useEffect, useState } from 'react';
import api from '../api';
import CategoryChart from '../components/charts/CategoryChart'; // <-- IMPORT THE CHART

// ... (keep the StatCard component as is)
const StatCard = ({ title, value, ... }) => ( ... );

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get('/analytics/stats');
        setStats(response.data);
      } catch (error) {
        console.error("Failed to fetch dashboard stats:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, []);

  if (loading) {
    return <div className="p-6">Loading dashboard...</div>;
  }

  // ... (keep the logic for calculating totalReports, etc.)
  const totalReports = ...;
  const resolvedReports = ...;
  const resolutionRate = ...;

  // Prepare data for the chart. Recharts prefers the key to be 'name'.
  const categoryChartData = stats?.categoryCounts.map(item => ({
    name: item._id, // The category name (e.g., "Garbage")
    count: item.count,
  })) || [];

  return (
    <div>
      <h2 className="text-3xl font-bold mb-6 text-gray-800">Main Analytics Dashboard</h2>

      {/* Stat Cards Grid (no change here) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
         {/* ... StatCards ... */}
      </div>

      {/* Charts and Heatmap section */}
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-3 bg-white p-6 rounded-lg shadow-md">
          <h3 className="font-bold text-lg mb-4">Issues by Category</h3>
          {/* --- REPLACE THE PLACEHOLDER WITH THE ACTUAL CHART --- */}
          <CategoryChart data={categoryChartData} />
        </div>
      </div>
       <div className="mt-8 bg-white p-6 rounded-lg shadow-md">
          <h3 className="font-bold text-lg">Strategic Heatmap (Placeholder)</h3>
       </div>
    </div>
  );
};

export default AdminDashboard;
Code Explanation
We imported our new CategoryChart component.

Your backend API returns the category data as an array like [{ _id: 'Pothole', count: 5 }]. We added a small bit of code to transform this array into the format Recharts prefers: [{ name: 'Pothole', count: 5 }].

We then replaced the placeholder div with <CategoryChart data={categoryChartData} />, passing the transformed data into the chart.

Your dashboard now has a live, interactive bar chart that visualizes the breakdown of report categories!

----------------------------------------------------------------------------------------------------

## Part 1: Backend - Create the Performance API Endpoint
We need to tell the server how to calculate this new statistic.

Update the Analytics Controller:

Open controllers/analyticsController.js and add a new function to calculate the performance data.

File: controllers/analyticsController.js

JavaScript

const Report = require('../models/Report.model');
// ... keep other imports

// ... keep the existing getDashboardStats, exportReportsCsv, etc.

/**
 * @desc    Get avg resolution time grouped by department
 * @route   GET /api/analytics/performance
 * @access  Private (Admin only)
 */
exports.getDepartmentPerformance = async (req, res) => {
  try {
    const performanceData = await Report.aggregate([
      // 1. Only consider reports that have been resolved
      { $match: { status: 'Resolved', assignedDepartment: { $exists: true } } },

      // 2. Calculate the time difference in milliseconds
      {
        $project: {
          assignedDepartment: 1,
          resolutionTime: { $subtract: ['$updatedAt', '$createdAt'] },
        },
      },

      // 3. Group by department and calculate the average time
      {
        $group: {
          _id: '$assignedDepartment',
          avgResolutionTime: { $avg: '$resolutionTime' },
        },
      },

      // 4. Join with the departments collection to get the department name
      {
        $lookup: {
          from: 'departments',
          localField: '_id',
          foreignField: '_id',
          as: 'department',
        },
      },

      // 5. Clean up the output
      {
        $project: {
          _id: 0,
          departmentName: { $arrayElemAt: ['$department.name', 0] },
          // Convert average time from milliseconds to days, rounded to 2 decimal places
          avgDays: {
            $round: [{ $divide: ['$avgResolutionTime', 1000 * 60 * 60 * 24] }, 2],
          },
        },
      },
    ]);
    res.status(200).json(performanceData);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};
Create a New Route for Analytics:

It's best practice to have a separate file for analytics routes. In your routes/ folder, create a new file analytics.routes.js.

File: routes/analytics.routes.js

JavaScript

const express = require('express');
const router = express.Router();
const { getDashboardStats, getDepartmentPerformance } = require('../controllers/analyticsController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// Middleware to protect all routes in this file
router.use(authMiddleware, roleMiddleware(['admin']));

// @route   GET /api/analytics/stats
router.get('/stats', getDashboardStats);

// @route   GET /api/analytics/performance
router.get('/performance', getDepartmentPerformance);

module.exports = router;
Use the New Route in index.js:

Finally, tell your main server file to use this new routes file.

File: index.js

JavaScript

// ... other app.use() lines
app.use('/api/gamification', require('./routes/gamification.routes.js'));
app.use('/api/analytics', require('./routes/analytics.routes.js')); // <-- ADD THIS LINE
Your backend is now ready to serve the performance data.

## Part 2: Frontend - Build the Performance Chart
Now, let's create the new chart component and add it to the dashboard.

Create the PerformanceChart.jsx Component:

Inside src/components/charts/, create a new file named PerformanceChart.jsx.

A horizontal bar chart is excellent for comparing performance.

File: src/components/charts/PerformanceChart.jsx

JavaScript

import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

const PerformanceChart = ({ data }) => {
  return (
    <ResponsiveContainer width="100%" height={300}>
      {/* layout="vertical" makes it a horizontal bar chart */}
      <BarChart
        layout="vertical"
        data={data}
        margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
      >
        <CartesianGrid strokeDasharray="3 3" />
        <XAxis type="number" domain={[0, 'dataMax + 2']} /> {/* Add a little padding to the end of the bars */}
        <YAxis dataKey="name" type="category" width={120} />
        <Tooltip />
        <Legend />
        <Bar dataKey="avgDays" fill="#82ca9d" name="Avg. Resolution (Days)" />
      </BarChart>
    </ResponsiveContainer>
  );
};

export default PerformanceChart;
Update the Admin Dashboard to Display the Chart:

We'll now fetch the data and render the new chart.

File: src/pages/AdminDashboard.jsx

JavaScript

import React, { useEffect, useState } from 'react';
import api from '../api';
import CategoryChart from '../components/charts/CategoryChart';
import PerformanceChart from '../components/charts/PerformanceChart'; // <-- IMPORT NEW CHART

const StatCard = ({ title, value }) => ( /* ... as before ... */ );

const AdminDashboard = () => {
  const [stats, setStats] = useState(null);
  const [performanceData, setPerformanceData] = useState(null); // <-- NEW STATE
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAllData = async () => {
      try {
        // Fetch both sets of data at the same time
        const [statsRes, performanceRes] = await Promise.all([
          api.get('/analytics/stats'),
          api.get('/analytics/performance')
        ]);
        setStats(statsRes.data);
        setPerformanceData(performanceRes.data);
      } catch (error) {
        console.error("Failed to fetch dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchAllData();
  }, []);

  // ... (loading logic and stat card calculations as before)
  if (loading) { /* ... */ }

  const categoryChartData = stats?.categoryCounts.map(item => ({
    name: item._id,
    count: item.count,
  })) || [];

  // Prepare data for the new performance chart
  const performanceChartData = performanceData?.map(item => ({
      name: item.departmentName,
      avgDays: item.avgDays,
  })) || [];

  return (
    <div>
      <h2 className="text-3xl font-bold mb-6 text-gray-800">Main Analytics Dashboard</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* ... StatCards ... */}
      </div>
      <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-6"> {/* <-- UPDATED GRID */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="font-bold text-lg mb-4">Issues by Category</h3>
          <CategoryChart data={categoryChartData} />
        </div>
        {/* --- ADD THE NEW PERFORMANCE CHART --- */}
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="font-bold text-lg mb-4">Department Performance</h3>
          <PerformanceChart data={performanceChartData} />
        </div>
      </div>
       <div className="mt-8 bg-white p-6 rounded-lg shadow-md">
          <h3 className="font-bold text-lg">Strategic Heatmap (Placeholder)</h3>
       </div>
    </div>
  );
};

export default AdminDashboard;
Code Explanation
Backend: We created a sophisticated MongoDB aggregation pipeline that calculates the average resolution time and groups it by department. This is a very efficient way to perform complex calculations directly in the database.

Frontend: We created a new PerformanceChart component. By setting layout="vertical" and swapping the XAxis and YAxis types, we easily created a horizontal bar chart, which is ideal for comparing the performance of different departments.

Data Fetching: In the AdminDashboard, we now use Promise.all to fetch data from both analytics endpoints simultaneously. This is more efficient than fetching them one after the other.



----------------------------------------------------------------------------------------------------

The next step is to build the "All Reports Management" page. This will be the master view where the Admin can see, search, and filter every report in the system, as outlined in the workflow.

## Step 1: Create a Reusable Tag Component
First, let's create a small, reusable component for the colored "Status" and "Priority" tags. This will keep our table code clean.

Create a new folder: Inside src/components/, create a new folder named ui.

Create the component file: Inside src/components/ui/, create StatusTag.jsx.

File: src/components/ui/StatusTag.jsx

JavaScript

import React from 'react';

const StatusTag = ({ text }) => {
  // Define colors based on the text content
  const colorClasses = {
    // Statuses
    'Pending': 'bg-yellow-100 text-yellow-800',
    'AssignedToDept': 'bg-blue-100 text-blue-800',
    'AssignedToWorker': 'bg-blue-100 text-blue-800',
    'Resolved': 'bg-green-100 text-green-800',
    'Rejected': 'bg-red-100 text-red-800',
    // Priorities
    'Low': 'bg-gray-100 text-gray-800',
    'Medium': 'bg-orange-100 text-orange-800',
    'High': 'bg-pink-100 text-pink-800',
    'Critical': 'bg-red-200 text-red-900 font-bold',
  };

  // Use a default style if no match is found
  const tagClass = colorClasses[text] || 'bg-gray-100 text-gray-800';

  return (
    <span className={`px-2 py-1 text-xs font-medium rounded-full ${tagClass}`}>
      {text}
    </span>
  );
};

export default StatusTag;
## Step 2: Create the All Reports Page
Now, let's build the main page component that will fetch and display the reports in a table.

Create the page file: Inside src/pages/, create a new file named AllReportsPage.jsx.

File: src/pages/AllReportsPage.jsx

JavaScript

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import StatusTag from '../components/ui/StatusTag';

const AllReportsPage = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ status: '', priority: '' });

  useEffect(() => {
    const fetchReports = async () => {
      setLoading(true);
      try {
        // Build query parameters from the filters state
        const params = new URLSearchParams();
        if (filters.status) params.append('status', filters.status);
        if (filters.priority) params.append('priority', filters.priority);
        
        const response = await api.get(`/reports?${params.toString()}`);
        setReports(response.data);
      } catch (error) {
        console.error("Failed to fetch reports:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, [filters]); // Refetch whenever the filters change

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  return (
    <div>
      <h2 className="text-3xl font-bold mb-6 text-gray-800">All Reports Management</h2>

      {/* Filter Bar */}
      <div className="mb-6 bg-white p-4 rounded-lg shadow-md flex items-center gap-4">
        <select name="status" value={filters.status} onChange={handleFilterChange} className="border border-gray-300 rounded-md p-2">
          <option value="">All Statuses</option>
          <option value="Pending">Pending</option>
          <option value="AssignedToDept">Assigned to Dept</option>
          <option value="AssignedToWorker">Assigned to Worker</option>
          <option value="Resolved">Resolved</option>
          <option value="Rejected">Rejected</option>
        </select>
        <select name="priority" value={filters.priority} onChange={handleFilterChange} className="border border-gray-300 rounded-md p-2">
          <option value="">All Priorities</option>
          <option value="Low">Low</option>
          <option value="Medium">Medium</option>
          <option value="High">High</option>
          <option value="Critical">Critical</option>
        </select>
      </div>

      {/* Reports Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        <table className="min-w-full bg-white">
          <thead className="bg-gray-800 text-white">
            <tr>
              <th className="py-3 px-4 text-left">Category</th>
              <th className="py-3 px-4 text-left">Status</th>
              <th className="py-3 px-4 text-left">Priority</th>
              <th className="py-3 px-4 text-left">Submitted On</th>
              <th className="py-3 px-4 text-left">Actions</th>
            </tr>
          </thead>
          <tbody className="text-gray-700">
            {loading ? (
              <tr><td colSpan="5" className="text-center py-4">Loading reports...</td></tr>
            ) : (
              reports.map(report => (
                <tr key={report._id} className="border-b border-gray-200 hover:bg-gray-100">
                  <td className="py-3 px-4">{report.category}</td>
                  <td className="py-3 px-4"><StatusTag text={report.status} /></td>
                  <td className="py-3 px-4"><StatusTag text={report.priority} /></td>
                  <td className="py-3 px-4">{new Date(report.createdAt).toLocaleDateString()}</td>
                  <td className="py-3 px-4">
                    <Link to={`/admin/reports/${report._id}`} className="text-indigo-600 hover:text-indigo-900">
                      View Details
                    </Link>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AllReportsPage;
## Step 3: Add the New Page to Your Router
Finally, we need to tell your application's router about this new page.

File to Modify: src/App.jsx

Add the route for the AllReportsPage inside your AdminLayout.

JavaScript

// src/App.jsx
// ... other imports
import AllReportsPage from './pages/AllReportsPage'; // <-- IMPORT THE NEW PAGE

function App() {
  // ... (useAuthStore hook)

  return (
    <Routes>
      {/* ... (login route and root redirect) */}
      
      <Route
        path="/admin/*"
        element={
          <ProtectedRoute>
            <AdminLayout />
          </ProtectedRoute>
        }
      >
        <Route path="dashboard" element={<AdminDashboard />} />
        {/* --- ADD THIS NEW ROUTE --- */}
        <Route path="reports" element={<AllReportsPage />} /> 
      </Route>

    </Routes>
  );
}

export default App;
Code Explanation
StatusTag.jsx: We created a simple component that takes a text prop (like "Pending" or "Critical") and applies a specific color style. This makes our main table code much cleaner.

AllReportsPage.jsx:

It uses a filters state object to keep track of the user's selections in the dropdown menus.

The useEffect hook fetches data from /api/reports. Crucially, it has [filters] as a dependency. This means any time the user changes a filter, the component automatically re-runs the useEffect hook to fetch new, filtered data from the backend.

The JSX maps over the reports array to create the table rows and uses our new StatusTag component for a polished look.

App.jsx: We simply added the new route, /admin/reports, so that when a user clicks the "All Reports" link in the sidebar, this new page is rendered.

----------------------------------------------------------------------------------------------------

Of course. The next logical step is to build the "Detailed Report View" page.

This is a two-part task. First, we need to add two new endpoints to your backend to get and update a single report's details. Then, we'll build the frontend page to display this information.

## Part 1: Backend - Add New Endpoints
Update the Report Controller:

Open controllers/reportController.js and add these two new functions. Your updateReportDetails function was already there but may not have been fully implemented; this version ensures it works as needed.

File: controllers/reportController.js

JavaScript

// ... at the top with other imports
const Department = require('../models/Department.model');

// ... keep all existing functions

/**
 * @desc    Get a single report by its ID
 * @route   GET /api/reports/:id
 */
exports.getReportById = async (req, res) => {
  try {
    const report = await Report.findById(req.params.id)
      .populate('submittedBy', 'name email')
      .populate('assignedDepartment', 'name')
      .populate('assignedWorker', 'name')
      .populate('history.updatedBy', 'name role');

    if (!report) {
      return res.status(404).json({ message: 'Report not found' });
    }
    res.status(200).json(report);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

/**
 * @desc    Update a report's details (priority, funds) by Admin
 * @route   PATCH /api/reports/:id/details
 */
exports.updateReportDetails = async (req, res) => {
    try {
        const { priority, fundsAllocated } = req.body;
        const report = await Report.findById(req.params.id);
        if (!report) return res.status(404).json({ message: 'Report not found.' });

        if (priority) report.priority = priority;
        if (fundsAllocated) report.fundsAllocated = fundsAllocated;

        // Add a history entry for the update
        report.history.push({
            status: report.status,
            updatedBy: req.user.id,
            notes: `Details updated by Admin. Priority set to ${priority || report.priority}. Funds allocated: ₹${fundsAllocated || report.fundsAllocated}.`
        });

        await report.save();
        res.status(200).json(report);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};
Add the New Routes:

Open routes/report.routes.js and add the new routes.

File: routes/report.routes.js

JavaScript

// ... other imports

// --- ADD THE NEW FUNCTIONS TO THE IMPORT ---
const {
  // ... existing functions
  getReportById,
  updateReportDetails
} = require('../controllers/reportController');

// ... middleware imports

// ... Citizen Routes

// B. Staff Routes
router.get('/', authMiddleware, roleMiddleware(['admin', 'subhead']), getAllReports);

// --- ADD THESE NEW ROUTES ---
router.get('/:id', authMiddleware, roleMiddleware(['admin', 'subhead', 'worker']), getReportById);
router.patch('/:id/details', authMiddleware, roleMiddleware(['admin']), updateReportDetails);

router.patch('/:id/status', authMiddleware, roleMiddleware(['admin', 'subhead', 'worker']), updateReportStatus);
router.patch('/:id/assign', authMiddleware, roleMiddleware(['admin', 'subhead']), assignReport);

module.exports = router;
## Part 2: Frontend - Build the Detail Page
Now let's build the frontend page that uses these new endpoints.

Create the Journey Tracker Component:

This component will display the report's history in a timeline.

File: src/components/reports/JourneyTracker.jsx (create the reports folder)

JavaScript

import React from 'react';
import StatusTag from '../ui/StatusTag';

const JourneyTracker = ({ history = [] }) => {
  if (history.length === 0) {
    return <p>No history available for this report.</p>;
  }

  return (
    <div className="space-y-6 border-l-2 border-gray-300 ml-3">
      {history.map((entry, index) => (
        <div key={index} className="relative">
          <div className="absolute -left-[11px] h-5 w-5 bg-indigo-500 rounded-full"></div>
          <div className="ml-8">
            <div className="flex items-center gap-4">
              <StatusTag text={entry.status} />
              <span className="text-sm text-gray-500">
                {new Date(entry.timestamp).toLocaleString()}
              </span>
            </div>
            <p className="mt-2 text-gray-700">{entry.notes}</p>
            <p className="text-xs text-gray-500">
              by {entry.updatedBy?.name || 'System'} ({entry.updatedBy?.role || 'Citizen'})
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default JourneyTracker;
Create the Detailed Report Page:

This is the main page component.

File: src/pages/ReportDetailPage.jsx

JavaScript

import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import api from '../api';
import JourneyTracker from '../components/reports/JourneyTracker';
import { MapContainer, TileLayer, Marker } from 'react-leaflet';
import StatusTag from '../components/ui/StatusTag';

const ReportDetailPage = () => {
  const { reportId } = useParams();
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  // State for the admin action forms
  const [priority, setPriority] = useState('');
  const [funds, setFunds] = useState('');

  useEffect(() => {
    const fetchReport = async () => {
      try {
        const response = await api.get(`/reports/${reportId}`);
        setReport(response.data);
        setPriority(response.data.priority);
        setFunds(response.data.fundsAllocated);
      } catch (error) {
        console.error("Failed to fetch report details:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchReport();
  }, [reportId]);

  const handleDetailsUpdate = async () => {
    try {
      const response = await api.patch(`/reports/${reportId}/details`, {
        priority: priority,
        fundsAllocated: funds,
      });
      setReport(response.data); // Refresh report with new data
      alert('Report details updated successfully!');
    } catch (error) {
      console.error("Failed to update details:", error);
      alert('Failed to update details.');
    }
  };

  if (loading) return <div>Loading report details...</div>;
  if (!report) return <div>Report not found.</div>;

  const position = [report.location.coordinates[1], report.location.coordinates[0]];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Left and Middle Columns */}
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h2 className="text-2xl font-bold mb-4">Report Details ({report.category})</h2>
          <img src={report.imageUrl} alt="Report" className="w-full h-80 object-cover rounded-md mb-4" />
          <p>{report.description}</p>
          <div className="mt-4 flex gap-4">
            <StatusTag text={report.status} />
            <StatusTag text={report.priority} />
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-xl font-bold mb-4">Location</h3>
            <div style={{ height: '300px', width: '100%' }}>
                <MapContainer center={position} zoom={15} style={{ height: '100%', width: '100%' }}>
                    <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
                    <Marker position={position}></Marker>
                </MapContainer>
            </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-md">
            <h3 className="text-xl font-bold mb-4">Report Journey Tracker</h3>
            <JourneyTracker history={report.history} />
        </div>
      </div>

      {/* Right Column - Admin Actions */}
      <div className="bg-white p-6 rounded-lg shadow-md h-fit">
        <h3 className="text-xl font-bold mb-4">Admin Actions</h3>
        <div className="space-y-4">
          <div>
            <label className="block font-medium">Update Priority</label>
            <select value={priority} onChange={(e) => setPriority(e.target.value)} className="w-full p-2 border rounded-md">
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
              <option value="Critical">Critical</option>
            </select>
          </div>
          <div>
            <label className="block font-medium">Allocate Funds (₹)</label>
            <input type="number" value={funds} onChange={(e) => setFunds(e.target.value)} className="w-full p-2 border rounded-md" />
          </div>
          <button onClick={handleDetailsUpdate} className="w-full bg-indigo-600 text-white py-2 rounded-md hover:bg-indigo-700">
            Save Changes
          </button>
        </div>
      </div>
    </div>
  );
};

export default ReportDetailPage;
Update the Main Router:

Add the new dynamic route to App.jsx. A dynamic route uses a colon (:) to indicate a URL parameter.

File: src/App.jsx

JavaScript

// ... other imports
import ReportDetailPage from './pages/ReportDetailPage'; // <-- IMPORT THE NEW PAGE

function App() {
  // ...
  return (
    <Routes>
      {/* ... */}
      <Route path="/admin/*" /* ... */ >
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="reports" element={<AllReportsPage />} />
        {/* --- ADD THIS DYNAMIC ROUTE --- */}
        <Route path="reports/:reportId" element={<ReportDetailPage />} />
      </Route>
    </Routes>
  );
}
export default App;
Code Explanation
Backend: We added two standard endpoints: one to get a specific document by its ID and another to update specific fields on that document. We use .populate() to include details from other collections, making the data richer for the frontend.

useParams: In ReportDetailPage.jsx, we use the useParams hook from react-router-dom to get the :reportId from the URL, so we know which report to fetch.

Layout: The page uses a 3-column grid layout to organize the vast amount of information cleanly, just as described in the workflow.

Admin Actions: The forms in the right-hand panel are controlled React components. When the "Save Changes" button is clicked, it calls the new PATCH /api/reports/:id/details endpoint to update the report.



----------------------------------------------------------------------------------------------------

 the next step is to build the "Department & Staff Management" page.

This page is crucial for the Admin to set up the organizational structure. To build it, we first need to add one new endpoint to the backend to fetch a list of all existing staff members.

## Part 1: Backend - Add Endpoint to Get Staff
Update the User Management Controller:

Open controllers/userManagementController.js and add a new function to get all users who are not citizens.

File: controllers/userManagementController.js

JavaScript

const User = require('../models/User.model');
const bcrypt = require('bcryptjs');

// ... (keep the existing createStaff function)
exports.createStaff = async (req, res) => { /* ... */ };

/**
 * @desc    Get all staff members (admin, subhead, worker)
 * @route   GET /api/users/staff
 * @access  Private (Admin only)
 */
exports.getAllStaff = async (req, res) => {
    try {
        // Find all users whose role is not 'citizen'
        const staff = await User.find({ role: { $ne: 'citizen' } })
            .populate('department', 'name') // Show the department name instead of just the ID
            .select('-password'); // Exclude passwords from the response

        res.status(200).json(staff);
    } catch (err) {
        console.error(err.message);
        res.status(500).send('Server Error');
    }
};
Update the User Management Routes:

Open routes/userManagement.routes.js and add the new GET route.

File: routes/userManagement.routes.js

JavaScript

const express = require('express');
const router = express.Router();
// --- IMPORT THE NEW FUNCTION ---
const { createStaff, getAllStaff } = require('../controllers/userManagementController');

const authMiddleware = require('../middleware/authMiddleware');
// We will restrict fetching staff to admins only for this example
const roleMiddleware = require('../middleware/roleMiddleware');

// --- ADD THE NEW GET ROUTE ---
router.get('/staff', authMiddleware, roleMiddleware(['admin']), getAllStaff);

router.post(
    '/staff', 
    authMiddleware, 
    roleMiddleware(['admin', 'subhead']), 
    createStaff
);

module.exports = router;
## Part 2: Frontend - Build the Management Page
Now let's build the frontend page with tables to display the data and modals (pop-ups) for creating new entries.

Create the Page Component:

In src/pages/, create a new file named ManagementPage.jsx.

File: src/pages/ManagementPage.jsx

JavaScript

import React, { useState, useEffect } from 'react';
import api from '../api';
import StatusTag from '../components/ui/StatusTag'; // We can reuse this for roles

const ManagementPage = () => {
  const [departments, setDepartments] = useState([]);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);

  // State for the "Create Staff" modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newStaff, setNewStaff] = useState({ name: '', email: '', password: '', role: 'worker', departmentId: '' });

  const fetchData = async () => {
    setLoading(true);
    try {
      const [deptRes, staffRes] = await Promise.all([
        api.get('/departments'),
        api.get('/users/staff')
      ]);
      setDepartments(deptRes.data);
      setStaff(staffRes.data);
    } catch (error) {
      console.error("Failed to fetch management data:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewStaff(prev => ({ ...prev, [name]: value }));
  };

  const handleCreateStaff = async (e) => {
    e.preventDefault();
    try {
      await api.post('/users/staff', newStaff);
      alert('Staff member created successfully!');
      setIsModalOpen(false);
      fetchData(); // Refresh data
    } catch (error) {
      console.error("Failed to create staff:", error);
      alert(`Failed to create staff: ${error.response?.data?.message || 'Server error'}`);
    }
  };

  if (loading) return <div>Loading management data...</div>;

  return (
    <div>
      <h2 className="text-3xl font-bold mb-6 text-gray-800">Department & Staff Management</h2>

      {/* Staff Section */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xl font-bold">Staff Members</h3>
          <button onClick={() => setIsModalOpen(true)} className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700">
            + Create Staff
          </button>
        </div>
        <table className="min-w-full">
          <thead className="bg-gray-800 text-white">
            <tr>
              <th className="py-3 px-4 text-left">Name</th>
              <th className="py-3 px-4 text-left">Email</th>
              <th className="py-3 px-4 text-left">Role</th>
              <th className="py-3 px-4 text-left">Department</th>
            </tr>
          </thead>
          <tbody className="text-gray-700">
            {staff.map(member => (
              <tr key={member._id} className="border-b hover:bg-gray-100">
                <td className="py-3 px-4">{member.name}</td>
                <td className="py-3 px-4">{member.email}</td>
                <td className="py-3 px-4"><StatusTag text={member.role} /></td>
                <td className="py-3 px-4">{member.department?.name || 'N/A'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* TODO: Add Departments Table here in the future */}

      {/* Create Staff Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white p-8 rounded-lg shadow-xl w-full max-w-md">
            <h3 className="text-2xl font-bold mb-6">Create New Staff Member</h3>
            <form onSubmit={handleCreateStaff} className="space-y-4">
              <input type="text" name="name" placeholder="Full Name" onChange={handleInputChange} required className="w-full p-2 border rounded-md" />
              <input type="email" name="email" placeholder="Email Address" onChange={handleInputChange} required className="w-full p-2 border rounded-md" />
              <input type="password" name="password" placeholder="Temporary Password" onChange={handleInputChange} required className="w-full p-2 border rounded-md" />
              <select name="role" onChange={handleInputChange} value={newStaff.role} required className="w-full p-2 border rounded-md">
                <option value="worker">Worker</option>
                <option value="subhead">Subhead</option>
              </select>
              <select name="departmentId" onChange={handleInputChange} required className="w-full p-2 border rounded-md">
                <option value="">Select Department</option>
                {departments.map(dept => <option key={dept._id} value={dept._id}>{dept.name}</option>)}
              </select>
              <div className="flex justify-end gap-4 pt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 bg-gray-300 rounded-md hover:bg-gray-400">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700">Create</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManagementPage;
Update the Main Router:

Add the new route to src/App.jsx.

File: src/App.jsx

JavaScript

// ... other imports
import ManagementPage from './pages/ManagementPage'; // <-- IMPORT THE NEW PAGE

function App() {
  // ...
  return (
    <Routes>
      {/* ... */}
      <Route path="/admin/*" /* ... */ >
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="reports" element={<AllReportsPage />} />
        <Route path="reports/:reportId" element={<ReportDetailPage />} />
        {/* --- ADD THIS NEW ROUTE --- */}
        <Route path="management" element={<ManagementPage />} />
      </Route>
    </Routes>
  );
}
export default App;
Code Explanation
Backend: We added a simple getAllStaff function and its corresponding route so the frontend has a way to fetch the list of staff members. We use .populate('department', 'name') to make the response more useful, including the department's name directly.

Frontend State: The ManagementPage component fetches and holds the lists of departments and staff in its state.

Modal Logic: We use a simple boolean state, isModalOpen, to control the visibility of the "Create Staff" form. When the user clicks the create button, we set it to true.

Dynamic Form: The "Create Staff" form is dynamic. The "Select Department" dropdown is populated using the list of departments we fetched from the API.

Data Refresh: After a new staff member is successfully created, we close the modal and call fetchData() again to refresh the tables with the new information.

----------------------------------------------------------------------------------------------------

The final key page from the workflow is the "Action Required Queue". This will be the Admin's high-priority inbox for issues that the automated system couldn't handle or that have become urgent.

## Step 1: Create the "Action Required" Page
This page will have two tabs. We will reuse our existing backend endpoint (GET /api/reports/all) with different filters to populate each tab.

Create the page file: In src/pages/, create a new file named ActionRequiredPage.jsx.

File: src/pages/ActionRequiredPage.jsx

JavaScript

import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import StatusTag from '../components/ui/StatusTag';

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
## Step 2: Add the Page to Your Router
Finally, let's add the link to this page in your main application router.

File to Modify: src/App.jsx

JavaScript

// ... other imports
import ActionRequiredPage from './pages/ActionRequiredPage'; // <-- IMPORT THE NEW PAGE

function App() {
  // ...
  return (
    <Routes>
      {/* ... */}
      <Route path="/admin/*" /* ... */ >
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="reports" element={<AllReportsPage />} />
        <Route path="reports/:reportId" element={<ReportDetailPage />} />
        <Route path="management" element={<ManagementPage />} />
        {/* --- ADD THIS NEW ROUTE --- */}
        <Route path="action-required" element={<ActionRequiredPage />} />
      </Route>
    </Routes>
  );
}
export default App;
Code Explanation
Tabbed Interface: We use a simple activeTab state. Clicking a button changes this state, which triggers the useEffect hook to refetch the correct data.

Efficient Data Fetching: We are efficiently reusing the GET /api/reports/all endpoint.

For the "SLA Breaches" tab, we fetch reports where priority is Critical (since your backend slaTracker.js job automatically sets this).

For the "Manual Review" tab, we fetch reports where category is Unclassified. (Note: For this to work, you must ensure your future AI system assigns this specific category string to reports it cannot identify).

Conditional UI: The table's content and the action button text change slightly depending on which tab is active, providing better context for the Admin.



----------------------------------------------------------------------------------------------------


----------------------------------------------------------------------------------------------------


----------------------------------------------------------------------------------------------------


----------------------------------------------------------------------------------------------------


----------------------------------------------------------------------------------------------------