import React from 'react';
import { Badge } from '../common';

const STATUS_VARIANT_MAP: Record<string, 'success' | 'warning' | 'danger' | 'info' | 'neutral'> = {
  Draft: 'danger',
  Cancelled: 'neutral',
  Closed: 'neutral',
  Disabled: 'neutral',
  'On Hold': 'warning',
  'To Receive and Bill': 'warning',
  'To Bill': 'warning',
  'To Receive': 'info',
  Pending: 'warning',
  'Partially Ordered': 'info',
  'Partly Paid': 'warning',
  Unpaid: 'warning',
  Overdue: 'danger',
  Return: 'info',
  'Debit Note Issued': 'info',
  Submitted: 'info',
  Ordered: 'success',
  Completed: 'success',
  Delivered: 'success',
  Paid: 'success',
  Active: 'success',
  Enabled: 'success',
};

export const StatusBadge: React.FC<{ status?: string }> = ({ status = 'Draft' }) => {
  const variant = STATUS_VARIANT_MAP[status] || 'neutral';
  return (
    <Badge variant={variant} size="sm">
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {status}
    </Badge>
  );
};
