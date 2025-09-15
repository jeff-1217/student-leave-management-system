
import React from 'react';
import { LeaveStatus } from '../types';

interface LeaveStatusBadgeProps {
  status: LeaveStatus;
}

const LeaveStatusBadge: React.FC<LeaveStatusBadgeProps> = ({ status }) => {
  const statusStyles: Record<LeaveStatus, string> = {
    [LeaveStatus.PENDING]: 'bg-yellow-100 text-yellow-800',
    [LeaveStatus.APPROVED]: 'bg-green-100 text-green-800',
    [LeaveStatus.REJECTED]: 'bg-red-100 text-red-800',
  };

  return (
    <span className={`px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${statusStyles[status]}`}>
      {status}
    </span>
  );
};

export default LeaveStatusBadge;
