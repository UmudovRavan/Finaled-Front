import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { buyingService } from '../api';
import { DocListView, StatusBadge } from '../components/buying';
import type { MaterialRequestDto } from '../types';

export const MaterialRequestPage: React.FC = () => {
  const navigate = useNavigate();
  const [rows, setRows] = useState<MaterialRequestDto[]>([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const data = await buyingService.listSetupResource('transactions/material-requests').catch(() => []);
      setRows(data as any);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <DocListView
      title="Material Request"
      addButtonLabel="Add Material Request"
      onAdd={() => navigate('/material-request/new')}
      onRefresh={load}
      loading={loading}
      rows={rows}
      onRowClick={(row) => navigate(`/material-request/${row.id}`)}
      filters={[
        { key: 'name', label: 'ID', type: 'text' },
        {
          key: 'materialRequestType',
          label: 'Purpose',
          type: 'select',
          options: ['Purchase', 'Material Transfer', 'Material Issue', 'Manufacture', 'Customer Provided'],
        },
        { key: 'status', label: 'Status', type: 'select', options: ['Draft', 'Pending', 'Ordered', 'Cancelled'] },
      ]}
      columns={[
        { key: 'name', label: 'ID', render: (r) => <span className="font-mono text-xs text-indigo-500">{r.name}</span> },
        { key: 'materialRequestType', label: 'Purpose' },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        { key: 'transactionDate', label: 'Transaction Date' },
        { key: 'scheduleDate', label: 'Required By' },
        { key: 'perOrdered', label: '% Ordered', align: 'right', render: (r) => `${r.perOrdered ?? 0}%` },
      ]}
    />
  );
};
