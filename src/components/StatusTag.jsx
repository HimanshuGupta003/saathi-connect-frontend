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