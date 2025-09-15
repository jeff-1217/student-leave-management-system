import { User, UserRole, LeaveRequest, LeaveStatus, LeaveType, LeaveStats } from '../types';

let mockLeaveRequests: LeaveRequest[] = [
  { id: '1', studentId: 'S001', studentName: 'Alice Johnson', leaveType: LeaveType.SICK, startDate: '2024-07-20', endDate: '2024-07-21', reason: 'Fever and headache.', status: LeaveStatus.APPROVED, createdAt: '2024-07-18T10:00:00Z' },
  { id: '2', studentId: 'S001', studentName: 'Alice Johnson', leaveType: LeaveType.PERSONAL, startDate: '2024-08-01', endDate: '2024-08-03', reason: 'Family wedding.', status: LeaveStatus.PENDING, createdAt: '2024-07-15T11:30:00Z' },
  { id: '3', studentId: 'S002', studentName: 'Bob Williams', leaveType: LeaveType.SICK, startDate: '2024-07-22', endDate: '2024-07-22', reason: 'Food poisoning.', status: LeaveStatus.REJECTED, createdAt: '2024-07-20T09:00:00Z' },
  { id: '4', studentId: 'S003', studentName: 'Charlie Brown', leaveType: LeaveType.VACATION, startDate: '2024-06-10', endDate: '2024-06-15', reason: 'Annual vacation.', status: LeaveStatus.APPROVED, createdAt: '2024-05-25T14:00:00Z' },
  { id: '5', studentId: 'S002', studentName: 'Bob Williams', leaveType: LeaveType.PERSONAL, startDate: '2024-08-05', endDate: '2024-08-05', reason: 'Attending a conference.', status: LeaveStatus.PENDING, createdAt: '2024-07-21T16:45:00Z' },
  { id: '6', studentId: 'S001', studentName: 'Alice Johnson', leaveType: LeaveType.SICK, startDate: '2024-05-15', endDate: '2024-05-16', reason: 'Migraine.', status: LeaveStatus.APPROVED, createdAt: '2024-05-14T08:20:00Z' },
];

let mockUsers: User[] = [
    { id: 'S001', name: 'Alice Johnson', email: 'alice@example.com', role: UserRole.STUDENT },
    { id: 'S002', name: 'Bob Williams', email: 'bob@example.com', role: UserRole.STUDENT },
    { id: 'S003', name: 'Charlie Brown', email: 'charlie@example.com', role: UserRole.STUDENT },
    { id: 'A001', name: 'Admin User', email: 'admin@example.com', role: UserRole.ADMIN },
];


const simulateDelay = <T,>(data: T): Promise<T> => 
  new Promise(resolve => setTimeout(() => resolve(data), 500));

export const api = {
  login: (role: UserRole): Promise<User> => {
    const user = mockUsers.find(u => u.role === role);
    if(user) {
        return simulateDelay(user);
    }
    return Promise.reject(new Error(`No user with role ${role} found.`));
  },

  getStudentLeaveRequests: (studentId: string): Promise<LeaveRequest[]> => {
    const requests = mockLeaveRequests
      .filter(req => req.studentId === studentId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return simulateDelay(requests);
  },
  
  getAllLeaveRequests: (): Promise<LeaveRequest[]> => {
    const requests = [...mockLeaveRequests].sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    return simulateDelay(requests);
  },

  applyForLeave: (newRequestData: Omit<LeaveRequest, 'id' | 'status' | 'createdAt'>): Promise<LeaveRequest> => {
    const newRequest: LeaveRequest = {
      ...newRequestData,
      id: String(mockLeaveRequests.length + 1),
      status: LeaveStatus.PENDING,
      createdAt: new Date().toISOString(),
    };
    mockLeaveRequests.unshift(newRequest);
    return simulateDelay(newRequest);
  },

  updateLeaveStatus: (requestId: string, status: LeaveStatus): Promise<LeaveRequest> => {
    const requestIndex = mockLeaveRequests.findIndex(req => req.id === requestId);
    if (requestIndex > -1) {
      mockLeaveRequests[requestIndex].status = status;
      return simulateDelay(mockLeaveRequests[requestIndex]);
    }
    return Promise.reject(new Error('Request not found'));
  },

  getLeaveStats: (): Promise<LeaveStats> => {
    const stats: LeaveStats = { pending: 0, approved: 0, rejected: 0 };
    mockLeaveRequests.forEach(req => {
      if (req.status === LeaveStatus.PENDING) stats.pending++;
      if (req.status === LeaveStatus.APPROVED) stats.approved++;
      if (req.status === LeaveStatus.REJECTED) stats.rejected++;
    });
    return simulateDelay(stats);
  },

  getUsers: (): Promise<User[]> => {
    return simulateDelay([...mockUsers].sort((a,b) => a.name.localeCompare(b.name)));
  },

  addUser: (newUserData: Omit<User, 'id'>): Promise<User> => {
    if (mockUsers.some(u => u.email === newUserData.email)) {
        return Promise.reject(new Error('User with this email already exists.'));
    }
    const newUser: User = {
      ...newUserData,
      id: (newUserData.role === UserRole.STUDENT ? 'S' : 'A') + String(mockUsers.length + 100).padStart(3, '0'),
    };
    mockUsers.push(newUser);
    return simulateDelay(newUser);
  },
};