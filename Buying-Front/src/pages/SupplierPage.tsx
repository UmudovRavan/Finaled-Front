import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { buyingService } from '../api';
import { DocListView, StatusBadge } from '../components/buying';
import type { SupplierDto } from '../types';

export const SupplierPage: React.FC = () => {
  const navigate = useNavigate();
  const [rows, setRows] = useState<SupplierDto[]>([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setRows(await buyingService.getSuppliers());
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
      title="Supplier"
      addButtonLabel="Add Supplier"
      onAdd={() => navigate('/supplier/new')}
      onRefresh={load}
      loading={loading}
      rows={rows}
      onRowClick={(row) => navigate(`/supplier/${row.id}`)}
      filters={[
        { key: 'name', label: 'ID', type: 'text' },
        { key: 'supplierName', label: 'Supplier Name', type: 'text' },
        { key: 'supplierGroup', label: 'Supplier Group', type: 'text' },
        {
          key: 'supplierType',
          label: 'Supplier Type',
          type: 'select',
          options: ['Company', 'Individual', 'Partnership'],
        },
      ]}
      columns={[
        {
          key: 'supplierName',
          label: 'Supplier Name',
          render: (r) => (
            <span className="font-semibold text-slate-900 dark:text-white">
              {r.supplierName || r.name}
            </span>
          ),
        },
        {
          key: 'status',
          label: 'Status',
          render: (r) => (
            <StatusBadge status={r.disabled ? 'Disabled' : r.onHold ? 'On Hold' : 'Active'} />
          ),
        },
        { key: 'supplierType', label: 'Supplier Type' },
        { key: 'supplierGroup', label: 'Supplier Group' },
        { key: 'defaultCurrency', label: 'Billing Currency' },
        {
          key: 'name',
          label: 'ID',
          render: (r) => <span className="font-mono text-xs text-indigo-500">{r.name}</span>,
        },
      ]}
    />
  );
};
