import React from 'react';
import { Badge } from '../common';

const STATUS_LABELS: Record<string, string> = {
  OnHold: 'On Hold',
  ToReceiveAndBill: 'To Receive and Bill',
  ToBill: 'To Bill',
  ToReceive: 'To Receive',
  PartiallyOrdered: 'Partially Ordered',
  PartlyPaid: 'Partly Paid',
  DebitNoteIssued: 'Debit Note Issued',
  InternalTransfer: 'Internal Transfer',
  ToDeliverAndBill: 'To Deliver and Bill',
};

const STATUS_VARIANT_MAP: Record<string, 'success' | 'warning' | 'danger' | 'info' | 'neutral'> = {
  Draft: 'danger',
  Cancelled: 'neutral',
  Closed: 'neutral',
  Disabled: 'neutral',
  'On Hold': 'warning',
  OnHold: 'warning',
  'To Receive and Bill': 'warning',
  ToReceiveAndBill: 'warning',
  'To Bill': 'warning',
  ToBill: 'warning',
  'To Receive': 'info',
  ToReceive: 'info',
  Pending: 'warning',
  'Partially Ordered': 'info',
  PartiallyOrdered: 'info',
  'Partly Paid': 'warning',
  PartlyPaid: 'warning',
  Unpaid: 'warning',
  Overdue: 'danger',
  Return: 'info',
  'Debit Note Issued': 'info',
  DebitNoteIssued: 'info',
  Submitted: 'info',
  Ordered: 'success',
  Completed: 'success',
  Delivered: 'success',
  Paid: 'success',
  Active: 'success',
  Enabled: 'success',
  Saved: 'success',
};

export const StatusBadge: React.FC<{ status?: string }> = ({ status = 'Draft' }) => {
  const variant = STATUS_VARIANT_MAP[status] || 'neutral';
  const label = STATUS_LABELS[status] || status;
  return (
    <Badge variant={variant} size="sm">
      <span className="w-1.5 h-1.5 rounded-full bg-current" />
      {label}
    </Badge>
  );
};
