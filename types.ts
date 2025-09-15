export enum UserRole {
  STUDENT = 'STUDENT',
  ADMIN = 'ADMIN',
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  password?: string;
}

export enum LeaveStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  REJECTED = 'REJECTED',
}

export enum LeaveType {
  SICK = 'Sick Leave',
  PERSONAL = 'Personal Leave',
  VACATION = 'Vacation',
  OTHER = 'Other',
}

export interface LeaveRequest {
  id: string;
  studentId: string;
  studentName: string;
  leaveType: LeaveType;
  startDate: string;
  endDate: string;
  reason: string;
  status: LeaveStatus;
  createdAt: string;
}

export interface LeaveStats {
  pending: number;
  approved: number;
  rejected: number;
}