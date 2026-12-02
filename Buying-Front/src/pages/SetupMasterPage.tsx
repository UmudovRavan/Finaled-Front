import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { buyingService } from '../api';
import { DocListView, StatusBadge } from '../components/buying';
import type { GenericMasterRecord } from '../types';
import { toast } from '../utils';

export interface SetupMasterField {
  key: string;
  label: string;
  required?: boolean;
  type?: 'text' | 'number' | 'email' | 'checkbox' | 'select' | 'textarea';
  options?: string[];
  defaultValue?: any;
}

export interface SetupMasterConfig {
  basePath: string;
  title: string;
  addLabel: string;
  endpoint: string;
  fields: SetupMasterField[];
  hasCountriesTable?: boolean;
  topActionLabel?: string;
  topActionPath?: string;
}

export const SetupMasterPage: React.FC<{ config: SetupMasterConfig }> = ({ config }) => {
  const navigate = useNavigate();
  const [rows, setRows] = useState<GenericMasterRecord[]>([]);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    try {
      setLoading(true);
      setRows(await buyingService.listSetupResource(config.endpoint));
    } catch {
      setRows([]);
    } finally {
      setLoading(false);
    }
  }, [config.endpoint]);

  useEffect(() => {
    load();
  }, [load]);

  const tableFields = config.fields.filter((f) => f.type !== 'checkbox' && f.type !== 'textarea').slice(0, 4);

  const columns = [
    ...tableFields.map((f) => ({
      key: f.key,
      label: f.label,
      render: (r: any) => (
        <span className={f.key === 'name' ? 'font-semibold text-slate-900 dark:text-white' : ''}>
          {r?.[f.key] ?? '—'}
        </span>
      ),
    })),
    {
      key: 'status',
      label: 'Status',
      render: (r: any) => (
        <StatusBadge status={r.disabled || r.enabled === false ? 'Disabled' : r.status || 'Enabled'} />
      ),
    },
  ];

  return (
    <DocListView
      title={config.title}
      addButtonLabel={config.addLabel}
      onAdd={() => navigate(`${config.basePath}/new`)}
      onRefresh={load}
      loading={loading}
      rows={rows}
      onRowClick={(row) => navigate(`${config.basePath}/${row.id}`)}
      filters={tableFields.slice(0, 2).map((f) => ({
        key: f.key,
        label: f.label,
        type: 'text',
      }))}
      columns={columns}
      bulkActions={[
        {
          label: 'Delete',
          danger: true,
          onExecute: async (ids) => {
            await Promise.all(
              ids.map((id) => buyingService.deleteSetupResource(config.endpoint, id).catch(() => null))
            );
            toast.success('Seçilmiş qeydlər silindi');
            load();
          },
        },
      ]}
    />
  );
};
