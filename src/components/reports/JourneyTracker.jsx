import React from 'react';
import StatusTag from '../StatusTag';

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