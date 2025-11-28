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