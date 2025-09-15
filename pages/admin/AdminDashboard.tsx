import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { api } from '../../services/mockApi';
import { LeaveRequest, LeaveStats, LeaveStatus, User, UserRole } from '../../types';
import StatCard from '../../components/StatCard';
import LeaveStatusBadge from '../../components/LeaveStatusBadge';
import LeaveTrendChart from '../../components/LeaveTrendChart';


const AddUserForm: React.FC<{ onUserAdded: () => void; onCancel: () => void }> = ({ onUserAdded, onCancel }) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState<UserRole>(UserRole.STUDENT);
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !email || !password) {
            setError('All fields are required.');
            return;
        }
        setError('');
        setIsSubmitting(true);
        try {
            await api.addUser({ name, email, password, role });
            onUserAdded();
        } catch (err: any) {
            setError(err.message || 'Failed to add user.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="bg-white p-8 rounded-lg shadow-lg">
            <h2 className="text-2xl font-bold text-gray-800 mb-6">Add New User</h2>
            {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">{error}</div>}
            <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                    <label htmlFor="name" className="block text-sm font-medium text-gray-700">Full Name</label>
                    <input type="text" id="name" value={name} onChange={(e) => setName(e.target.value)} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm" />
                </div>
                <div>
                    <label htmlFor="email" className="block text-sm font-medium text-gray-700">Email Address</label>
                    <input type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm" />
                </div>
                 <div>
                    <label htmlFor="password" className="block text-sm font-medium text-gray-700">Password</label>
                    <input type="password" id="password" value={password} onChange={(e) => setPassword(e.target.value)} className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm" />
                </div>
                <div>
                    <label htmlFor="role" className="block text-sm font-medium text-gray-700">Role</label>
                    <select id="role" value={role} onChange={(e) => setRole(e.target.value as UserRole)} className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md">
                        <option value={UserRole.STUDENT}>Student</option>
                        <option value={UserRole.ADMIN}>Admin</option>
                    </select>
                </div>
                <div className="flex justify-end space-x-4">
                    <button type="button" onClick={onCancel} className="px-6 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">Cancel</button>
                    <button type="submit" disabled={isSubmitting} className="px-6 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50">
                        {isSubmitting ? 'Adding...' : 'Add User'}
                    </button>
                </div>
            </form>
        </div>
    );
};


const AdminDashboard: React.FC = () => {
  const [allRequests, setAllRequests] = useState<LeaveRequest[]>([]);
  const [stats, setStats] = useState<LeaveStats>({ pending: 0, approved: 0, rejected: 0 });
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<LeaveStatus | 'ALL'>('ALL');
  const [users, setUsers] = useState<User[]>([]);
  const [isAddingUser, setIsAddingUser] = useState(false);

  const fetchData = useCallback(async () => {
    setIsLoading(true);
    const [requests, statsData, usersData] = await Promise.all([
      api.getAllLeaveRequests(),
      api.getLeaveStats(),
      api.getUsers()
    ]);
    setAllRequests(requests);
    setStats(statsData);
    setUsers(usersData);
    setIsLoading(false);
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleUpdateStatus = async (requestId: string, status: LeaveStatus) => {
    await api.updateLeaveStatus(requestId, status);
    fetchData(); // Refetch all data to ensure consistency
  };

  const filteredRequests = useMemo(() => {
    if (filter === 'ALL') return allRequests;
    return allRequests.filter(req => req.status === filter);
  }, [allRequests, filter]);

  const ActionButtons: React.FC<{ request: LeaveRequest }> = ({ request }) => {
    if (request.status !== LeaveStatus.PENDING) {
      return <span className="text-gray-400 text-sm">Resolved</span>;
    }
    return (
      <div className="flex space-x-2">
        <button
          onClick={() => handleUpdateStatus(request.id, LeaveStatus.APPROVED)}
          className="bg-green-500 text-white px-3 py-1 rounded-md text-xs font-semibold hover:bg-green-600 transition"
        >
          Approve
        </button>
        <button
          onClick={() => handleUpdateStatus(request.id, LeaveStatus.REJECTED)}
          className="bg-red-500 text-white px-3 py-1 rounded-md text-xs font-semibold hover:bg-red-600 transition"
        >
          Reject
        </button>
      </div>
    );
  };
  
  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Admin Dashboard</h1>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <StatCard title="Pending Requests" value={stats.pending} color="bg-yellow-100" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-yellow-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>} />
        <StatCard title="Approved Leaves" value={stats.approved} color="bg-green-100" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} />
        <StatCard title="Rejected Leaves" value={stats.rejected} color="bg-red-100" icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-red-600" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>} />
      </div>

      <div className="mb-8">
        <LeaveTrendChart data={allRequests} />
      </div>

      {/* Leave Requests Table */}
      <div className="bg-white shadow-lg rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b flex justify-between items-center">
          <h2 className="text-xl font-bold text-gray-800">All Leave Requests</h2>
          <div className="flex space-x-2">
            {(['ALL', ...Object.values(LeaveStatus)] as const).map(status => (
                <button
                    key={status}
                    onClick={() => setFilter(status)}
                    className={`px-3 py-1 rounded-full text-sm font-medium ${filter === status ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
                >
                    {status}
                </button>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
          {isLoading ? (
            <p className="text-center py-10 text-gray-500">Loading requests...</p>
          ) : filteredRequests.length > 0 ? (
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Student</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Leave Type</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Dates</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Reason</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredRequests.map((req) => (
                  <tr key={req.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{req.studentName}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{req.leaveType}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{req.startDate} to {req.endDate}</td>
                    <td className="px-6 py-4 text-sm text-gray-600 max-w-xs truncate">{req.reason}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <LeaveStatusBadge status={req.status} />
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <ActionButtons request={req} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-center py-10 text-gray-500">No requests match the filter.</p>
          )}
        </div>
      </div>

        {/* --- User Management Section --- */}
        <div className="mt-12">
            {isAddingUser ? (
                <AddUserForm onUserAdded={() => { setIsAddingUser(false); fetchData(); }} onCancel={() => setIsAddingUser(false)} />
            ) : (
                <div className="bg-white shadow-lg rounded-lg overflow-hidden">
                    <div className="px-6 py-4 border-b flex justify-between items-center">
                        <h2 className="text-xl font-bold text-gray-800">User Management</h2>
                        <button
                            onClick={() => setIsAddingUser(true)}
                            className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700 flex items-center transition duration-300 ease-in-out"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 mr-2" viewBox="0 0 20 20" fill="currentColor">
                                <path d="M8 9a3 3 0 100-6 3 3 0 000 6zM8 11a6 6 0 016 6H2a6 6 0 016-6zM16 11a1 1 0 10-2 0v1h-1a1 1 0 100 2h1v1a1 1 0 102 0v-1h1a1 1 0 100-2h-1v-1z" />
                            </svg>
                            Add New User
                        </button>
                    </div>
                    <div className="overflow-x-auto">
                        {isLoading ? (
                            <p className="text-center py-10 text-gray-500">Loading users...</p>
                        ) : users.length > 0 ? (
                            <table className="min-w-full divide-y divide-gray-200">
                                <thead className="bg-gray-50">
                                    <tr>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
                                        <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                                    </tr>
                                </thead>
                                <tbody className="bg-white divide-y divide-gray-200">
                                    {users.map((user) => (
                                        <tr key={user.id} className="hover:bg-gray-50 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{user.name}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-600">{user.email}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${user.role === UserRole.ADMIN ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'}`}>
                                                    {user.role}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        ) : (
                            <p className="text-center py-10 text-gray-500">No users found.</p>
                        )}
                    </div>
                </div>
            )}
        </div>

    </div>
  );
};

export default AdminDashboard;