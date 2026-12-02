import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { buyingService } from '../api';
import { DocListView, StatusBadge } from '../components/buying';
import type { RequestForQuotationDto } from '../types';

export const RequestForQuotationPage: React.FC = () => {
  const navigate = useNavigate();
  const [rows, setRows] = useState<RequestForQuotationDto[]>([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setRows(await buyingService.getRfqs());
    } catch {
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <DocListView
      title="Request for Quotation"
      addButtonLabel="Add Request for Quotation"
      onAdd={() => navigate('/request-for-quotation/new')}
      onRefresh={load}
      loading={loading}
      rows={rows}
      onRowClick={(row) => navigate(`/request-for-quotation/${row.id}`)}
      filters={[
        { key: 'name', label: 'ID', type: 'text' },
        { key: 'company', label: 'Company', type: 'text' },
        { key: 'transactionDate', label: 'Date', type: 'date' },
        { key: 'status', label: 'Status', type: 'select', options: ['Draft', 'Submitted', 'Cancelled'] },
      ]}
      columns={[
        {
          key: 'name',
          label: 'ID',
          render: (r) => <span className="font-mono text-xs text-indigo-500">{r.name}</span>,
        },
        { key: 'company', label: 'Company' },
        { key: 'transactionDate', label: 'Date' },
        { key: 'scheduleDate', label: 'Required Date' },
        {
          key: 'status',
          label: 'Status',
          render: (r) => <StatusBadge status={r.status} />,
        },
      ]}
    />
  );
};
