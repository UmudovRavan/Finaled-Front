import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { buyingService } from '../api';
import { DocListView, StatusBadge } from '../components/buying';
import type { PurchaseInvoiceDto } from '../types';
import { formatCurrency } from '../utils';

export const PurchaseInvoicePage: React.FC = () => {
  const navigate = useNavigate();
  const [rows, setRows] = useState<PurchaseInvoiceDto[]>([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const data = await buyingService.listSetupResource('transactions/purchase-invoices').catch(() => []);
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
      title="Purchase Invoice"
      addButtonLabel="Add Purchase Invoice"
      onAdd={() => navigate('/purchase-invoice/new')}
      onRefresh={load}
      loading={loading}
      rows={rows}
      onRowClick={(row) => navigate(`/purchase-invoice/${row.id}`)}
      filters={[
        { key: 'name', label: 'ID', type: 'text' },
        { key: 'supplier', label: 'Supplier', type: 'text' },
        { key: 'supplierName', label: 'Supplier Name', type: 'text' },
        { key: 'company', label: 'Company', type: 'text' },
        { key: 'postingDate', label: 'Posting Date', type: 'date' },
        { key: 'billNo', label: 'Supplier Invoice No', type: 'text' },
        {
          key: 'status',
          label: 'Status',
          type: 'select',
          options: [
            'Draft',
            'Return',
            'Debit Note Issued',
            'Submitted',
            'Paid',
            'Partly Paid',
            'Unpaid',
            'Overdue',
            'Cancelled',
          ],
        },
      ]}
      columns={[
        {
          key: 'supplierName',
          label: 'Supplier Name',
          render: (r) => <span className="font-semibold text-slate-900 dark:text-white">{r.supplierName || r.supplier}</span>,
        },
        { key: 'status', label: 'Status', render: (r) => <StatusBadge status={r.status} /> },
        { key: 'postingDate', label: 'Posting Date' },
        { key: 'dueDate', label: 'Due Date' },
        { key: 'billNo', label: 'Supplier Invoice No' },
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
