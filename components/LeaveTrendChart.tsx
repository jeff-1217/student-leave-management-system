
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { LeaveRequest } from '../types';

interface LeaveTrendChartProps {
  data: LeaveRequest[];
}

const processData = (requests: LeaveRequest[]) => {
  const monthlyData: { [key: string]: { name: string; applications: number } } = {};
  const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  requests.forEach(req => {
    const month = new Date(req.startDate).getMonth();
    const year = new Date(req.startDate).getFullYear();
    const key = `${year}-${month}`;
    const monthName = `${monthNames[month]} ${year}`;

    if (!monthlyData[key]) {
      monthlyData[key] = { name: monthName, applications: 0 };
    }
    monthlyData[key].applications++;
  });

  return Object.values(monthlyData).sort((a,b) => {
    const [aMonth, aYear] = a.name.split(' ');
    const [bMonth, bYear] = b.name.split(' ');
    if (aYear !== bYear) return Number(aYear) - Number(bYear);
    return monthNames.indexOf(aMonth) - monthNames.indexOf(bMonth);
  });
};


const LeaveTrendChart: React.FC<LeaveTrendChartProps> = ({ data }) => {
  const chartData = processData(data);

  return (
    <div className="bg-white shadow-lg rounded-xl p-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Leave Trends per Month</h3>
      <div style={{ width: '100%', height: 300 }}>
        <ResponsiveContainer>
          <BarChart
            data={chartData}
            margin={{
              top: 5, right: 30, left: 20, bottom: 5,
            }}
          >
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Legend />
            <Bar dataKey="applications" fill="#3B82F6" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default LeaveTrendChart;
