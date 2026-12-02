import React, { useEffect, useState } from 'react';
import { UploadCloud } from 'lucide-react';
import { buyingService } from '../api';
import { FormSection } from '../components/buying';
import { TextInput } from '../components/buying/FormFields';
import { toast } from '../utils';

export const ImportSupplierInvoicePage: React.FC = () => {
  const [company, setCompany] = useState('Altensor');
  const [invoiceSeries, setInvoiceSeries] = useState('ACC-PINV-.YYYY.-');
  const [fileName, setFileName] = useState('');
  const [logs, setLogs] = useState<any[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const loadLogs = () => {
    buyingService
      .getImportSupplierInvoiceLogs()
      .then(setLogs)
      .catch(() => setLogs([]));
  };

  useEffect(() => {
    loadLogs();
  }, []);

  const handleImport = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      await buyingService.importSupplierInvoice({ company, invoiceSeries, fileName });
      toast.success('İdxal tamamlandı', 'Faktura uğurla import edildi.');
      loadLogs();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-bold text-slate-900 dark:text-white">Import Supplier Invoice</h2>
        <p className="text-xs text-slate-500 dark:text-zinc-400">
          XML / JSON tədarükçü fakturalarının avtomatik idxalı
        </p>
      </div>

      <FormSection title="Import Configuration">
        <form onSubmit={handleImport} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <TextInput label="Company" required value={company} onChange={setCompany} />
            <TextInput label="Invoice Series" required value={invoiceSeries} onChange={setInvoiceSeries} />
            <TextInput
              label="Invoice File Name / URL"
              value={fileName}
              onChange={setFileName}
              placeholder="invoice.xml"
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold bg-indigo-600 hover:bg-indigo-500 text-white"
          >
            <UploadCloud className="w-4 h-4" />
            <span>{submitting ? 'İdxal edilir...' : 'Import Invoices'}</span>
          </button>
        </form>
      </FormSection>

      <FormSection title="Import Logs">
        {logs.length === 0 ? (
          <p className="text-xs text-slate-500">Hələ import jurnalı yoxdur.</p>
        ) : (
          <div className="space-y-2 text-xs">
            {logs.map((l, idx) => (
              <div key={idx} className="p-3 rounded-lg bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800">
                {JSON.stringify(l)}
              </div>
            ))}
          </div>
        )}
      </FormSection>
    </div>
  );
};
