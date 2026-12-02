import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { buyingService } from '../api';
import { DocListView, StatusBadge } from '../components/buying';
import type { SupplierQuotationDto } from '../types';
import { formatCurrency } from '../utils';

export const SupplierQuotationPage: React.FC = () => {
  const navigate = useNavigate();
  const [rows, setRows] = useState<SupplierQuotationDto[]>([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setRows(await buyingService.getSupplierQuotations());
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
      title="Supplier Quotation"
      addButtonLabel="Add Supplier Quotation"
      onAdd={() => navigate('/supplier-quotation/new')}
      onRefresh={load}
      loading={loading}
      rows={rows}
      onRowClick={(row) => navigate(`/supplier-quotation/${row.id}`)}
      filters={[
        { key: 'name', label: 'ID', type: 'text' },
        { key: 'supplier', label: 'Supplier', type: 'text' },
        { key: 'supplierName', label: 'Supplier Name', type: 'text' },
        { key: 'company', label: 'Company', type: 'text' },
        {
          key: 'status',
          label: 'Status',
          type: 'select',
          options: ['Draft', 'Submitted', 'Stopped', 'Cancelled', 'Expired'],
        },
      ]}
      columns={[
        {
          key: 'supplierName',
          label: 'Supplier Name',
          render: (r) => <span className="font-semibold text-slate-900 dark:text-white">{r.supplierName || r.supplier}</span>,
        },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        { key: 'transactionDate', label: 'Date' },
        { key: 'validTill', label: 'Valid Till' },
        {
          key: 'grandTotal',
          label: 'Grand Total',
          align: 'right',
          render: (r) => <span className="font-semibold">{formatCurrency(r.grandTotal || 0, r.currency || '$')}</span>,
        },
        { key: 'name', label: 'ID', render: (r) => <span className="font-mono text-xs text-indigo-500">{r.name}</span> },
      ]}
    />
  );
};
