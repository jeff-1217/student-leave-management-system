
import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { api } from '../../services/mockApi';
import { LeaveRequest, LeaveType, LeaveStatus } from '../../types';
import LeaveStatusBadge from '../../components/LeaveStatusBadge';

const ApplyLeaveForm: React.FC<{ onLeaveApplied: () => void; onCancel: () => void }> = ({ onLeaveApplied, onCancel }) => {
    const { user } = useAuth();
    const [leaveType, setLeaveType] = useState<LeaveType>(LeaveType.SICK);
    const [startDate, setStartDate] = useState('');
    const [endDate, setEndDate] = useState('');
    const [reason, setReason] = useState('');
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!startDate || !endDate || !reason) {
            setError('All fields are required.');
            return;
        }
        if (new Date(startDate) > new Date(endDate)) {
            setError('End date cannot be before start date.');
            return;
        }
        setError('');
        setIsSubmitting(true);
        if (user) {
            await api.applyForLeave({
                studentId: user.id,
                studentName: user.name,
                leaveType,
                startDate,
                endDate,
                reason,
            });
            onLeaveApplied();
        }
        setIsSubmitting(false);
    };
    
    return (
      <div className="bg-white p-8 rounded-lg shadow-lg">
          <h2 className="text-2xl font-bold text-gray-800 mb-6">Apply for Leave</h2>
          {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">{error}</div>}
          <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                  <label htmlFor="leaveType" className="block text-sm font-medium text-gray-700">Leave Type</label>
                  <select id="leaveType" value={leaveType} onChange={(e) => setLeaveType(e.target.value as LeaveType)} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md">
                      {Object.values(LeaveType).map(type => <option key={type} value={type}>{type}</option>)}
                  </select>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                      <label htmlFor="startDate" className="block text-sm font-medium text-gray-700">Start Date</label>
                      <input type="date" id="startDate" value={startDate} onChange={(e) => setStartDate(e.target.value)} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm" />
                  </div>
                  <div>
                      <label htmlFor="endDate" className="block text-sm font-medium text-gray-700">End Date</label>
                      <input type="date" id="endDate" value={endDate} onChange={(e) => setEndDate(e.target.value)} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm" />
                  </div>
              </div>
              <div>
                  <label htmlFor="reason" className="block text-sm font-medium text-gray-700">Reason</label>
                  <textarea id="reason" rows={4} value={reason} onChange={(e) => setReason(e.target.value)} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"></textarea>
              </div>
              <div className="flex justify-end space-x-4">
                  <button type="button" onClick={onCancel} className="px-6 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">Cancel</button>
                  <button type="submit" disabled={isSubmitting} className="px-6 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50">
                      {isSubmitting ? 'Submitting...' : 'Submit Request'}
                  </button>
              </div>
          </form>
      </div>
    );
};


const StudentDashboard: React.FC = () => {
  const { user } = useAuth();
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isApplying, setIsApplying] = useState(false);

  const fetchLeaveRequests = useCallback(async () => {
    if (user) {
      setIsLoading(true);
      const requests = await api.getStudentLeaveRequests(user.id);
      setLeaveRequests(requests);
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchLeaveRequests();
  }, [fetchLeaveRequests]);
  
  const handleLeaveApplied = () => {
    setIsApplying(false);
    fetchLeaveRequests();
  };

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      {isApplying ? (
        <ApplyLeaveForm onLeaveApplied={handleLeaveApplied} onCancel={() => setIsApplying(false)} />
      ) : (
        <>
            <div className="bg-white shadow rounded-lg p-6 mb-8 flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900">Welcome, {user.name}</h1>
                    <p className="text-gray-600 mt-1">{user.email}</p>
                </div>
                <button 
                  onClick={() => setIsApplying(true)}
                  className="bg-blue-600 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-300 ease-in-out flex items-center"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                    </svg>
                    Apply for Leave
                </button>
            </div>
            
            <div className="bg-white shadow-lg rounded-lg overflow-hidden">
                 <div className="px-6 py-4 border-b">
                     <h2 className="text-xl font-bold text-gray-800">Your Leave History</h2>
                 </div>
                 <div className="overflow-x-auto">
                    {isLoading ? (
                        <p className="text-center py-10 text-gray-500">Loading leave history...</p>
                    ) : leaveRequests.length > 0 ? (
                        <table className="min-w-full divide-y divide-gray-200">
                            <thead className="bg-gray-50">
                                <tr>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Leave Type</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Dates</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reason</th>
                                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                                </tr>
                            </thead>
                            <tbody className="bg-white divide-y divide-gray-200">
                                {leaveRequests.map((req) => (
                                    <tr key={req.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{req.leaveType}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{req.startDate} to {req.endDate}</td>
                                        <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">{req.reason}</td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm">
                                            <LeaveStatusBadge status={req.status} />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                         <p className="text-center py-10 text-gray-500">You have no leave requests.</p>
                    )}
                 </div>
            </div>
        </>
      )}
    </div>
  );
};

export default StudentDashboard;
