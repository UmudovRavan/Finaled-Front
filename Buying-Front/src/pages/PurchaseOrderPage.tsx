import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { buyingService } from '../api';
import { DocListView, StatusBadge } from '../components/buying';
import type { PurchaseOrderDto } from '../types';
import { formatCurrency, toast } from '../utils';

export const PurchaseOrderPage: React.FC = () => {
  const navigate = useNavigate();
  const [rows, setRows] = useState<PurchaseOrderDto[]>([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      const data = await buyingService.getPurchaseOrders();
      setRows(data);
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
      title="Purchase Order"
      addButtonLabel="Add Purchase Order"
      onAdd={() => navigate('/purchase-order/new')}
      onRefresh={load}
      loading={loading}
      rows={rows}
      onRowClick={(row) => navigate(`/purchase-order/${row.id}`)}
      filters={[
        { key: 'name', label: 'ID', type: 'text' },
        { key: 'supplier', label: 'Supplier', type: 'text' },
        { key: 'supplierName', label: 'Supplier Name', type: 'text' },
        { key: 'company', label: 'Company', type: 'text' },
        {
          key: 'status',
          label: 'Status',
          type: 'select',
          options: [
            'Draft',
            'On Hold',
            'To Receive and Bill',
            'To Bill',
            'To Receive',
            'Completed',
            'Cancelled',
            'Closed',
            'Delivered',
          ],
        },
        {
          key: 'advancePaymentStatus',
          label: 'Advance Payment Status',
          type: 'select',
          options: ['Not Initiated', 'Initiated', 'Partially Paid', 'Fully Paid'],
        },
      ]}
      columns={[
        {
          key: 'supplierName',
          label: 'Supplier Name',
          render: (r) => (
            <span className="font-semibold text-slate-900 dark:text-white">
              {r.supplierName || r.supplier}
            </span>
          ),
        },
        {
          key: 'status',
          label: 'Status',
          render: (r) => <StatusBadge status={r.status} />,
        },
        { key: 'transactionDate', label: 'Date' },
        { key: 'scheduleDate', label: 'Required By' },
        {
          key: 'grandTotal',
          label: 'Grand Total',
          align: 'right',
          render: (r) => (
            <span className="font-semibold">{formatCurrency(r.grandTotal || 0, r.currency || '$')}</span>
          ),
        },
        {
          key: 'perBilled',
          label: '% Billed',
          align: 'right',
          render: (r) => `${r.perBilled ?? 0}%`,
        },
        {
          key: 'perReceived',
          label: '% Received',
          align: 'right',
          render: (r) => `${r.perReceived ?? 0}%`,
        },
        {
          key: 'name',
          label: 'ID',
          render: (r) => <span className="font-mono text-[11px] text-indigo-500">{r.name}</span>,
        },
      ]}
      bulkActions={[
        {
          label: 'Submit',
          onExecute: async (ids) => {
            await buyingService.bulkPurchaseOrderAction(ids, 'submit');
            toast.success('Seçilmiş sifarişlər təsdiqləndi');
            load();
          },
        },
        {
          label: 'Close',
          onExecute: async (ids) => {
            await buyingService.bulkPurchaseOrderAction(ids, 'close');
            toast.success('Seçilmiş sifarişlər bağlandı');
            load();
          },
        },
        {
          label: 'Reopen',
          onExecute: async (ids) => {
            await buyingService.bulkPurchaseOrderAction(ids, 'reopen');
            toast.success('Seçilmiş sifarişlər yenidən açıldı');
            load();
          },
        },
        {
          label: 'Cancel',
          danger: true,
          onExecute: async (ids) => {
            await buyingService.bulkPurchaseOrderAction(ids, 'cancel');
            toast.success('Seçilmiş sifarişlər ləğv edildi');
            load();
          },
        },
      ]}
    />
  );
};
