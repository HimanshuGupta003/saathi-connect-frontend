import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import socket from '../socket'; // Import the socket client
import toast from 'react-hot-toast'; // Import the toast notification library
import CategoryChart from '../components/charts/CategoryChart';
import Heatmap from '../components/Heatmap';

// Icon set to match the screenshot
const Icons = {
  Check: () => (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
      <path d="M9 16.2 4.8 12l-1.4 1.4L9 19 21 7l-1.4-1.4L9 16.2z" />
    </svg>
  ),
  Clock: () => (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
      <path d="M12 2a10 10 0 1 0 .001 20.001A10 10 0 0 0 12 2zm1 11h4v-2h-3V7h-2v6z" />
    </svg>
  ),
  ChatDots: () => (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
      <path d="M4 4h16a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H7l-3 3V6a2 2 0 0 1 2-2z" />
      <circle cx="10" cy="10.5" r="1.25" />
      <circle cx="14" cy="10.5" r="1.25" />
      <circle cx="18" cy="10.5" r="1.25" />
    </svg>
  ),
  TrendUp: () => (
    <svg viewBox="0 0 24 24" className="w-5 h-5" fill="currentColor">
      <path d="M21 7h-6v2h2.59l-5.3 5.3-3.3-3.29L3 17.01l1.41 1.41 4.58-4.58 3.3 3.29 6.71-6.71V13h2V7z" />
    </svg>
  ),
  MapPin: () => (
    <svg viewBox="0 0 24 24" className="w-6 h-6 text-rose-600" fill="currentColor" aria-hidden="true">
      <path d="M12 2c-3.866 0-7 3.134-7 7 0 5.25 7 13 7 13s7-7.75 7-13c0-3.866-3.134-7-7-7z"/>
      <circle cx="12" cy="9" r="3" fill="#ffffff"/>
    </svg>
  ),
};

// Redesigned card, matching the screenshot
const StatCard = ({ title, value, change, tone = 'gray', icon }) => {
  const toneCircle = {
    green: 'bg-green-100 text-green-600 ring-1 ring-green-200',
    amber: 'bg-amber-100 text-amber-600 ring-1 ring-amber-200',
    blue: 'bg-sky-100 text-sky-600 ring-1 ring-sky-200',
    pink: 'bg-rose-100 text-rose-600 ring-1 ring-rose-200',
    gray: 'bg-slate-100 text-slate-600 ring-1 ring-slate-200',
  }[tone];

  return (
    <div className="bg-white rounded-xl border border-gray-200 shadow-sm px-5 py-4">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500 font-medium">{title}</p>
          <p className="text-4xl font-extrabold text-gray-900 leading-tight mt-1">{value}</p>
        </div>
        <div className={`inline-flex items-center justify-center w-9 h-9 rounded-full ${toneCircle}`}>
          {icon}
        </div>
      </div>
      {change && (
        <p
          className={`text-sm mt-3 ${
            tone === 'amber' ? 'text-rose-600' : 'text-green-600'
          }`}
        >
          {change}
        </p>
      )}
    </div>
  );
};

const AdminDashboard = () => {
  // --- STATE MANAGEMENT ---
  const [stats, setStats] = useState(null);
  const [performanceData, setPerformanceData] = useState([]);
  const [geoJsonData, setGeoJsonData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [priorityFilter, setPriorityFilter] = useState('All Priorities');
  const [statusFilter, setStatusFilter] = useState('Active');
  const [weatherAlert, setWeatherAlert] = useState({ active: false, message: '' });
  const [trendData, setTrendData] = useState(null);
  const [topbarColor, setTopbarColor] = useState('#1f2937');

  // --- CENTRALIZED DATA FETCHING LOGIC ---
  const fetchDashboardData = useCallback(async () => {
    setLoading(true);
    try {
      const geoJsonParams = new URLSearchParams({
        priority: priorityFilter,
        status: statusFilter,
      });

      const [statsRes, performanceRes, weatherRes, trendsRes, geoJsonRes] = await Promise.all([
        api.get('/analytics/stats'),
        api.get('/analytics/performance'),
        api.get('/analytics/weather-alert'),
        api.get('/analytics/trends'),
        api.get(`/analytics/reports-geojson?${geoJsonParams.toString()}`)
      ]);
      
      setStats(statsRes.data);
      setPerformanceData(performanceRes.data);
      setWeatherAlert(weatherRes.data);
      setTrendData(trendsRes.data);
      setGeoJsonData(geoJsonRes.data);

    } catch (error) {
      console.error("Failed to fetch dashboard data:", error);
      toast.error("Could not refresh dashboard data.");
    } finally {
      setLoading(false);
    }
  }, [priorityFilter, statusFilter]);

  // --- EFFECT FOR INITIAL LOAD & FILTER CHANGES ---
  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  // --- EFFECT FOR REAL-TIME SOCKET UPDATES ---
  useEffect(() => {
    const handleNewReport = (newReport) => {
      toast.success(`New '${newReport.category}' report arrived! Dashboard updating...`);
      fetchDashboardData();
    };

    socket.on('newReport', handleNewReport);

    return () => {
      socket.off('newReport', handleNewReport);
    };
  }, [fetchDashboardData]);

  // --- DATA PREPARATION ---
  if (loading && !stats) {
    return <div className="p-6">Loading dashboard...</div>;
  }

  const totalReports = stats?.statusCounts.reduce((acc, item) => acc + item.count, 0) || 0;
  const resolvedReports = stats?.statusCounts.find(s => s._id === 'Resolved')?.count || 0;
  const resolutionRate = totalReports > 0 ? ((resolvedReports / totalReports) * 100).toFixed(1) : 0;
  const activeReports = totalReports - resolvedReports;
  const categoryChartData = stats?.categoryCounts.map(item => ({ name: item._id, count: item.count })) || [];
  const performanceChartData = performanceData?.map(item => ({
    name: item.departmentName,
    resolvedCount: item.resolvedCount,
    id: item.departmentId
  })) || [];

  const formatPercentageChange = (change) => {
    const num = parseFloat(change);
    if (isNaN(num) || num === 0) return `No change`;
    return `${num > 0 ? '+' : ''}${num}% from last month`;
  };

  const formatDaysChange = (change) => {
    const num = parseFloat(change);
    if (isNaN(num) || num === 0) return `No change`;
    const improvementText = num < 0 ? 'improvement' : 'increase';
    return `${Math.abs(num)} days ${improvementText}`;
  };

  return (
    <div className="space-y-6">
      {/* --- UI: Weather Alert --- */}
      {weatherAlert.active && (
        <div className="rounded-2xl ring-1 ring-amber-200 bg-amber-50 px-4 py-3 flex items-center gap-3">
          <span className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-amber-100 text-amber-700">!</span>
          <div className="text-sm text-amber-800">
            Weather Alert Active
            <span className="ml-2 text-amber-700/90">{weatherAlert.message}</span>
          </div>
          <button
            onClick={() => setWeatherAlert({ ...weatherAlert, active: false })}
            className="ml-auto text-sm font-medium text-amber-900/80 underline decoration-dotted"
          >
            dismiss
          </button>
        </div>
      )}

      {/* --- UI: Daily Monitoring --- */}
      <div>
        <h3 className="text-lg font-semibold text-slate-800 mb-3">Daily Monitoring</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
          <StatCard
            title="Resolution Rate"
            value={`${resolutionRate} %`}
            change={formatPercentageChange(trendData?.resolutionRateChange)}
            tone="green"
            icon={<Icons.Check />}
          />
          <StatCard
            title="Avg Response Time"
            value={`${stats?.averageResolutionTimeDays || 0} days`}
            change={formatDaysChange(trendData?.avgResponseTimeChange)}
            tone="amber"
            icon={<Icons.Clock />}
          />
          <StatCard
            title="Active Reports"
            value={activeReports}
            change={`${trendData?.newReportsToday || 0} new Today`}
            tone="blue"
            icon={<Icons.ChatDots />}
          />
          <StatCard
            title="Department Efficiency"
            value={`${Math.round(94)} %`}
            change="+1.2% this week"
            tone="pink"
            icon={<Icons.TrendUp />}
          />
        </div>
      </div>

      {/* --- UI: Charts --- */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
          <div className="p-5 border-b border-slate-200">
            <h3 className="text-2xl font-bold text-slate-900">Issues by Category</h3>
            <p className="text-sm text-slate-500 mt-1">Current active reports breakdown</p>
          </div>
          <div className="p-5">
            <CategoryChart data={categoryChartData} barColor={topbarColor} />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
          <div className="p-5 border-b border-slate-200 flex items-center justify-between">
            <h3 className="text-2xl font-bold text-slate-900">Department Performance</h3>
            <p className="text-sm text-gray-500 mt-1">Total reports resolved</p>
          </div>
          <div className="p-5 space-y-3">
            {performanceChartData.slice(0, 5).map((row) => (
              <Link
                key={row.id}
                to={`/admin/departments/${row.id}`}
                className="flex items-center justify-between rounded-lg bg-gray-100 px-4 py-3 hover:bg-gray-200 transition-colors"
              >
                <span className="text-sm text-gray-800 capitalize">{row.name}</span>
                <span className="text-[11px] px-2 py-1 rounded-full bg-green-100 text-green-700 ring-1 ring-green-200">
                  {`${row.resolvedCount} Resolved`}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      {/* --- UI: Strategic Heatmap --- */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm">
        <div className="p-5 border-b border-slate-200 flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Icons.MapPin />
            <h3 className="text-2xl font-extrabold text-slate-900">Strategic Heatmap</h3>
          </div>
          <div className="ml-auto flex items-center gap-3">
            <div className="relative">
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="appearance-none pl-3 pr-8 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-indigo-500/60 focus:outline-none"
              >
                <option>All Priorities</option>
                <option>Critical</option>
                <option>High</option>
                <option>Medium</option>
                <option>Low</option>
              </select>
              <span className="absolute right-2 top-2.5 text-slate-500 pointer-events-none">▾</span>
            </div>
            <div className="relative">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="appearance-none pl-3 pr-8 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-indigo-500/60 focus:outline-none"
              >
                <option>Active</option>
                <option>Resolved</option>
              </select>
              <span className="absolute right-2 top-2.5 text-slate-500 pointer-events-none">▾</span>
            </div>
          </div>
        </div>
        <div className="p-5">
          <div className="rounded-2xl border border-slate-200 overflow-hidden h-[420px] bg-white shadow-inner">
            <Heatmap data={geoJsonData} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;

