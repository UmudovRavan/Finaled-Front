import { axiosClient } from './axiosClient';
import type {
  BuyingDashboardData,
  BuyingLineItem,
  BuyingPaginationParams,
  BuyingSettingsDto,
  GenericMasterRecord,
  MaterialRequestDto,
  PurchaseInvoiceDto,
  PurchaseOrderDto,
  RequestForQuotationDto,
  SupplierDto,
  SupplierQuotationDto,
} from '../types';

const unwrap = <T>(res: any): T => {
  if (res?.data?.data !== undefined) return res.data.data as T;
  return res?.data as T;
};

const toList = <T>(res: any): T[] => {
  const payload = unwrap<any>(res);
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload?.rows)) return payload.rows;
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
};

const toDateOnly = (val?: string | null) => (val ? String(val).slice(0, 10) : '');

const toUtcIso = (val?: string | null): string | null => {
  if (!val) return null;
  const trimmed = String(val).trim();
  if (!trimmed) return null;
  if (trimmed.includes('T')) return trimmed.endsWith('Z') ? trimmed : `${trimmed}Z`;
  return `${trimmed.slice(0, 10)}T00:00:00.000Z`;
};

const EMPTY_GUID = '00000000-0000-0000-0000-000000000000';
const isGuid = (v?: string) =>
  Boolean(v && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v));

function mapLineFromBackend(item: any): BuyingLineItem {
  return {
    id: item.id,
    itemCode: item.itemCode || item.itemName || '',
    itemName: item.itemName || '',
    description: item.description || '',
    scheduleDate: toDateOnly(item.scheduleDate || item.requiredDate || item.expectedDeliveryDate),
    qty: Number(item.qty ?? 0),
    uom: item.uom || 'Nos',
    rate: Number(item.rate ?? 0),
    amount: Number(item.amount ?? 0),
    warehouse: item.warehouseCode || item.warehouse || '',
    receivedQty: item.receivedQty,
    billedAmt: item.billedAmt,
    ...(item.itemId ? { itemId: item.itemId } : {}),
  } as BuyingLineItem;
}

function mapLineToBackend(item: any) {
  return {
    id: item.id || undefined,
    itemId: isGuid(item.itemId) ? item.itemId : EMPTY_GUID,
    itemCode: item.itemCode || '',
    itemName: item.itemName || item.itemCode || '',
    description: item.description || '',
    scheduleDate: toUtcIso(item.scheduleDate),
    requiredDate: toUtcIso(item.scheduleDate) || new Date().toISOString(),
    qty: Number(item.qty || 0),
    uom: item.uom || 'Nos',
    rate: Number(item.rate || 0),
    amount: Number(item.amount || 0),
    warehouseCode: item.warehouse || undefined,
  };
}

function mapTaxFromBackend(t: any) {
  const ctMap: Record<string, string> = {
    OnNetTotal: 'On Net Total',
    Actual: 'Actual',
    OnPreviousRowAmount: 'On Previous Row Amount',
    OnPreviousRowTotal: 'On Previous Row Total',
  };
  return {
    ...t,
    chargeType: ctMap[t.chargeType] || t.chargeType || 'On Net Total',
  };
}

function mapPoFromBackend(raw: any): PurchaseOrderDto {
  return {
    ...raw,
    name: raw.documentNo || raw.name || raw.id,
    namingSeries: raw.namingSeries || 'PUR-ORD-.YYYY.-',
    supplier: raw.supplierId || raw.supplierName || '',
    supplierName: raw.supplierName || '',
    transactionDate: toDateOnly(raw.transactionDate),
    scheduleDate: toDateOnly(raw.scheduleDate),
    setWarehouse: raw.setTargetWarehouseCode || raw.setWarehouse || '',
    totalQty: Number(raw.totalQuantity ?? raw.totalQty ?? 0),
    total: Number(raw.totalAmount ?? raw.total ?? 0),
    terms: raw.termsDescription || raw.terms || '',
    items: Array.isArray(raw.items) ? raw.items.map(mapLineFromBackend) : [],
    taxes: Array.isArray(raw.taxes) ? raw.taxes.map(mapTaxFromBackend) : [],
    paymentSchedule: Array.isArray(raw.paymentSchedule) ? raw.paymentSchedule : [],
  };
}

function mapPoToBackend(form: Partial<PurchaseOrderDto>) {
  return {
    supplierId: isGuid(form.supplierId)
      ? form.supplierId
      : isGuid(form.supplier)
      ? form.supplier
      : EMPTY_GUID,
    orderConfirmationNo: form.orderConfirmationNo || null,
    transactionDate: toUtcIso(form.transactionDate) || new Date().toISOString(),
    scheduleDate: toUtcIso(form.scheduleDate),
    company: form.company || 'Altensor Default Company',
    isSubcontracted: Boolean(form.isSubcontracted),
    currency: form.currency || 'USD',
    setTargetWarehouseCode: form.setWarehouse || null,
    taxCategory: form.taxCategory || null,
    incoterm: form.incoterm || null,
    disableRoundedTotal: Boolean(form.disableRoundedTotal),
    termsDescription: form.terms || null,
    items: (form.items || []).map(mapLineToBackend),
    taxes: (form.taxes || []).map((t, idx) => ({
      rowNumber: idx + 1,
      chargeType: String(t.chargeType || 'OnNetTotal').replace(/\s+/g, ''),
      accountHead: t.accountHead || '',
      description: t.description || t.accountHead || '',
      rate: Number(t.rate || 0),
      taxAmount: Number(t.taxAmount || 0),
      total: Number(t.total || 0),
    })),
  };
}

function mapRfqFromBackend(raw: any): RequestForQuotationDto {
  return {
    ...raw,
    name: raw.documentNo || raw.name || raw.id,
    namingSeries: raw.namingSeries || 'PUR-RFQ-.YYYY.-',
    transactionDate: toDateOnly(raw.transactionDate),
    scheduleDate: toDateOnly(raw.scheduleDate),
    emailTemplate: raw.emailTemplateName || raw.emailTemplate || '',
    subject: raw.subject || 'Request for Quotation',
    terms: raw.termsDescription || raw.terms || '',
    suppliers: Array.isArray(raw.suppliers)
      ? raw.suppliers.map((s: any) => ({
          id: s.id,
          supplier: s.supplierId || s.supplierName || '',
          supplierName: s.supplierName || '',
          contact: s.contactName || '',
          emailId: s.emailId || '',
          sendEmail: s.sendEmail ?? true,
        }))
      : [],
    items: Array.isArray(raw.items) ? raw.items.map(mapLineFromBackend) : [],
  };
}

function mapSqFromBackend(raw: any): SupplierQuotationDto {
  return {
    ...raw,
    name: raw.documentNo || raw.name || raw.id,
    namingSeries: raw.namingSeries || 'PUR-SQTN-.YYYY.-',
    supplier: raw.supplierId || raw.supplierName || '',
    supplierName: raw.supplierName || '',
    transactionDate: toDateOnly(raw.transactionDate),
    validTill: toDateOnly(raw.validTill),
    totalQty: Number(raw.totalQuantity ?? raw.totalQty ?? 0),
    total: Number(raw.totalAmount ?? raw.total ?? 0),
    terms: raw.termsDescription || raw.terms || '',
    items: Array.isArray(raw.items) ? raw.items.map(mapLineFromBackend) : [],
    taxes: Array.isArray(raw.taxes) ? raw.taxes : [],
  };
}

function mapPiFromBackend(raw: any): PurchaseInvoiceDto {
  return {
    ...raw,
    name: raw.documentNo || raw.name || raw.id,
    namingSeries: raw.namingSeries || 'ACC-PINV-.YYYY.-',
    supplier: raw.supplierId || raw.supplierName || '',
    supplierName: raw.supplierName || '',
    postingDate: toDateOnly(raw.postingDate),
    dueDate: toDateOnly(raw.dueDate),
    billDate: toDateOnly(raw.billDate),
    setWarehouse: raw.setWarehouseCode || raw.setWarehouse || '',
    totalQty: Number(raw.totalQuantity ?? raw.totalQty ?? 0),
    total: Number(raw.totalAmount ?? raw.total ?? 0),
    terms: raw.termsDescription || raw.terms || '',
    items: Array.isArray(raw.items) ? raw.items.map(mapLineFromBackend) : [],
    taxes: Array.isArray(raw.taxes) ? raw.taxes : [],
  };
}

function mapMrFromBackend(raw: any): MaterialRequestDto {
  return {
    ...raw,
    name: raw.documentNo || raw.name || raw.id,
    namingSeries: raw.namingSeries || 'MAT-MR-.YYYY.-',
    transactionDate: toDateOnly(raw.transactionDate),
    scheduleDate: toDateOnly(raw.scheduleDate),
    setWarehouse: raw.setWarehouseCode || raw.setWarehouse || '',
    terms: raw.termsDescription || raw.terms || '',
    items: Array.isArray(raw.items) ? raw.items.map(mapLineFromBackend) : [],
  };
}

function mapSupplierFromBackend(raw: any): SupplierDto {
  return {
    ...raw,
    name: raw.supplierCode || raw.supplierName || raw.name || raw.id,
    supplierGroup: raw.supplierGroupName || raw.supplierGroup || '',
    defaultCurrency: raw.billingCurrency || raw.defaultCurrency || 'AZN',
    defaultBankAccount: raw.defaultCompanyBankAccount || raw.defaultBankAccount || '',
    defaultPriceList: raw.defaultPriceListName || raw.defaultPriceList || '',
    paymentTerms: raw.defaultPaymentTermsTemplateName || raw.paymentTerms || '',
    allowPurchaseInvoiceWithoutOrder: Boolean(
      raw.allowPurchaseInvoiceCreationWithoutPurchaseOrder ?? raw.allowPurchaseInvoiceWithoutOrder
    ),
    allowPurchaseInvoiceWithoutReceipt: Boolean(
      raw.allowPurchaseInvoiceCreationWithoutPurchaseReceipt ?? raw.allowPurchaseInvoiceWithoutReceipt
    ),
  };
}

function mapSupplierToBackend(form: Partial<SupplierDto>) {
  return {
    supplierCode: form.name || undefined,
    supplierName: form.supplierName || '',
    supplierType: form.supplierType || 'Company',
    country: form.country || 'Azerbaijan',
    billingCurrency: form.defaultCurrency || 'AZN',
    defaultCompanyBankAccount: form.defaultBankAccount || null,
    isTransporter: Boolean(form.isTransporter),
    isInternalSupplier: Boolean(form.isInternalSupplier),
    taxId: form.taxId || null,
    taxCategory: form.taxCategory || null,
    allowPurchaseInvoiceCreationWithoutPurchaseOrder: Boolean(form.allowPurchaseInvoiceWithoutOrder),
    allowPurchaseInvoiceCreationWithoutPurchaseReceipt: Boolean(form.allowPurchaseInvoiceWithoutReceipt),
    disabled: Boolean(form.disabled),
    isFrozen: Boolean(form.isFrozen),
    onHold: Boolean(form.onHold),
    website: form.website || null,
    supplierDetails: form.supplierDetails || null,
  };
}

function normalizeSetupRecordFromBackend(endpoint: string, raw: any): GenericMasterRecord {
  const name =
    raw.priceListName ||
    raw.supplierGroupName ||
    raw.itemName ||
    raw.itemGroupName ||
    raw.addressTitle ||
    raw.firstName ||
    raw.fullName ||
    raw.title ||
    raw.parentItemCode ||
    raw.supplierName ||
    raw.variableLabel ||
    raw.criteriaName ||
    raw.standingName ||
    raw.documentNo ||
    raw.name ||
    raw.id;

  const extra: Record<string, any> = {};
  if (endpoint === 'setup/price-lists' && Array.isArray(raw.countries)) {
    extra.countries = raw.countries.map((c: any) =>
      typeof c === 'string' ? { country: c } : c
    );
  }
  if (endpoint === 'setup/items') {
    extra.itemGroup = raw.itemGroupName ?? raw.itemGroup ?? '';
    extra.standardRate = raw.standardBuyingRate ?? raw.standardRate ?? 0;
  }
  if (endpoint === 'setup/item-groups') {
    extra.parentItemGroup = raw.parentItemGroupName ?? raw.parentItemGroup ?? '';
  }
  if (endpoint === 'setup/addresses') {
    extra.emailId = raw.emailAddress ?? raw.emailId;
  }
  if (endpoint === 'scorecards') {
    extra.currentScore = raw.currentSupplierScore ?? raw.currentScore;
  }
  if (endpoint === 'scorecards/variables') {
    extra.paramName = raw.path ?? raw.paramName;
  }

  return {
    ...raw,
    name,
    ...extra,
  };
}

function mapSetupPayloadToBackend(endpoint: string, payload: Record<string, any>) {
  const copy = { ...payload };
  if (endpoint !== 'setup/price-lists') {
    delete copy.countries;
  }
  if (endpoint === 'setup/price-lists') {
    return {
      ...copy,
      priceListName: copy.name || copy.priceListName || '',
      countries: Array.isArray(copy.countries)
        ? copy.countries.map((c: any) => (typeof c === 'string' ? c : c?.country)).filter(Boolean)
        : [],
    };
  }
  if (endpoint === 'setup/supplier-groups') {
    return { ...copy, supplierGroupName: copy.name || copy.supplierGroupName || '' };
  }
  if (endpoint === 'setup/item-groups') {
    return {
      ...copy,
      itemGroupName: copy.name || copy.itemGroupName || '',
      parentItemGroupName: copy.parentItemGroup || copy.parentItemGroupName || null,
    };
  }
  if (endpoint === 'setup/items') {
    return {
      ...copy,
      itemName: copy.name || copy.itemName || '',
      itemGroupName: copy.itemGroup || copy.itemGroupName || 'All Item Groups',
      standardBuyingRate: Number(copy.standardRate ?? copy.standardBuyingRate ?? 0),
    };
  }
  if (endpoint === 'setup/addresses') {
    return {
      ...copy,
      addressTitle: copy.name || copy.addressTitle || '',
      emailAddress: copy.emailId ?? copy.emailAddress,
      linkDocumentId: isGuid(copy.linkDocumentId) ? copy.linkDocumentId : EMPTY_GUID,
    };
  }
  if (endpoint === 'setup/contacts') {
    return {
      ...copy,
      firstName: copy.name || copy.firstName || '',
      fullName: copy.name || copy.fullName || '',
      linkDocumentId: isGuid(copy.linkDocumentId) ? copy.linkDocumentId : EMPTY_GUID,
    };
  }
  if (
    endpoint === 'setup/tax-templates' ||
    endpoint === 'setup/terms-templates' ||
    endpoint === 'setup/pricing-rules' ||
    endpoint === 'setup/promotional-schemes'
  ) {
    return { ...copy, title: copy.name || copy.title || '' };
  }
  if (endpoint === 'setup/product-bundles') {
    return { ...copy, parentItemCode: copy.name || copy.parentItemCode || '' };
  }
  if (endpoint === 'scorecards/variables') {
    return {
      ...copy,
      variableLabel: copy.name || copy.variableLabel || '',
      path: copy.paramName ?? copy.path ?? '',
    };
  }
  if (endpoint === 'scorecards/criteria') {
    return { ...copy, criteriaName: copy.name || copy.criteriaName || '' };
  }
  if (endpoint === 'scorecards/standings') {
    return { ...copy, standingName: copy.name || copy.standingName || '' };
  }
  if (endpoint === 'scorecards') {
    return {
      ...copy,
      supplierId: isGuid(copy.supplierId) ? copy.supplierId : isGuid(copy.name) ? copy.name : EMPTY_GUID,
    };
  }
  return copy;
}

export const buyingService = {
  async healthCheck() {
    const res = await axiosClient.get('/health');
    return res.data;
  },

  async getWorkspace() {
    const res = await axiosClient.get('/v1/buying/workspace');
    return unwrap<any>(res);
  },

  async getDashboard(): Promise<BuyingDashboardData> {
    const res = await axiosClient.get('/v1/buying/dashboard');
    const raw = unwrap<any>(res) || {};
    return {
      purchaseOrdersCount: Number(raw.purchaseOrdersCount ?? raw.totalPurchaseOrders ?? 0),
      totalPurchaseAmount: Number(raw.totalPurchaseAmount ?? 0),
      averageOrderValue: Number(raw.averageOrderValue ?? raw.averageOrderValues ?? 0),
      monthlyTrends: Array.isArray(raw.monthlyTrends) ? raw.monthlyTrends : [],
    };
  },

  // Purchase Orders
  async getPurchaseOrders(params?: BuyingPaginationParams): Promise<PurchaseOrderDto[]> {
    const res = await axiosClient.get('/v1/buying/transactions/purchase-orders', { params });
    return toList<any>(res).map(mapPoFromBackend);
  },
  async getPurchaseOrderById(id: string): Promise<PurchaseOrderDto> {
    const res = await axiosClient.get(`/v1/buying/transactions/purchase-orders/${id}`);
    return mapPoFromBackend(unwrap<any>(res));
  },
  async createPurchaseOrder(payload: Partial<PurchaseOrderDto>): Promise<PurchaseOrderDto> {
    const res = await axiosClient.post('/v1/buying/transactions/purchase-orders', mapPoToBackend(payload));
    return mapPoFromBackend(unwrap<any>(res));
  },
  async updatePurchaseOrder(id: string, payload: Partial<PurchaseOrderDto>): Promise<PurchaseOrderDto> {
    const res = await axiosClient.put(`/v1/buying/transactions/purchase-orders/${id}`, mapPoToBackend(payload));
    return mapPoFromBackend(unwrap<any>(res));
  },
  async submitPurchaseOrder(id: string) {
    const res = await axiosClient.post(`/v1/buying/transactions/purchase-orders/${id}/submit`);
    return unwrap<any>(res);
  },
  async cancelPurchaseOrder(id: string) {
    const res = await axiosClient.post(`/v1/buying/transactions/purchase-orders/${id}/cancel`);
    return unwrap<any>(res);
  },
  async holdPurchaseOrder(id: string) {
    const res = await axiosClient.post(`/v1/buying/transactions/purchase-orders/${id}/hold`);
    return unwrap<any>(res);
  },
  async resumePurchaseOrder(id: string) {
    const res = await axiosClient.post(`/v1/buying/transactions/purchase-orders/${id}/resume`);
    return unwrap<any>(res);
  },
  async closePurchaseOrder(id: string) {
    const res = await axiosClient.post(`/v1/buying/transactions/purchase-orders/${id}/close`);
    return unwrap<any>(res);
  },
  async reopenPurchaseOrder(id: string) {
    const res = await axiosClient.post(`/v1/buying/transactions/purchase-orders/${id}/reopen`);
    return unwrap<any>(res);
  },
  async makePurchaseReceiptFromPO(id: string) {
    const res = await axiosClient.post(`/v1/buying/transactions/purchase-orders/${id}/make-purchase-receipt`);
    return unwrap<any>(res);
  },
  async makePurchaseInvoiceFromPO(id: string) {
    const res = await axiosClient.post(`/v1/buying/transactions/purchase-orders/${id}/make-purchase-invoice`);
    return unwrap<any>(res);
  },
  async bulkPurchaseOrderAction(ids: string[], action: string) {
    const res = await axiosClient.post('/v1/buying/transactions/purchase-orders/bulk-action', { ids, action });
    return unwrap<any>(res);
  },

  // Request for Quotation (RFQ)
  async getRfqs(params?: BuyingPaginationParams): Promise<RequestForQuotationDto[]> {
    const res = await axiosClient.get('/v1/buying/transactions/rfqs', { params });
    return toList<any>(res).map(mapRfqFromBackend);
  },
  async getRfqById(id: string): Promise<RequestForQuotationDto> {
    const res = await axiosClient.get(`/v1/buying/transactions/rfqs/${id}`);
    return mapRfqFromBackend(unwrap<any>(res));
  },
  async createRfq(payload: Partial<RequestForQuotationDto>): Promise<RequestForQuotationDto> {
    const body = {
      subject: payload.subject || 'Request for Quotation',
      company: payload.company || 'Altensor Default Company',
      transactionDate: toUtcIso(payload.transactionDate) || new Date().toISOString(),
      scheduleDate: toUtcIso(payload.scheduleDate),
      emailTemplateName: payload.emailTemplate || null,
      sendAttachedFiles: payload.sendAttachedFiles ?? true,
      sendDocumentPrint: Boolean(payload.sendDocumentPrint),
      messageForSupplier: payload.messageForSupplier || '',
      termsDescription: payload.terms || null,
      suppliers: (payload.suppliers || []).map((s) => ({
        supplierId: isGuid(s.supplier) ? s.supplier : EMPTY_GUID,
        supplierName: s.supplierName || s.supplier || '',
        contactName: s.contact || '',
        emailId: s.emailId || '',
        sendEmail: s.sendEmail,
      })),
      items: (payload.items || []).map(mapLineToBackend),
    };
    const res = await axiosClient.post('/v1/buying/transactions/rfqs', body);
    return mapRfqFromBackend(unwrap<any>(res));
  },
  async updateRfq(id: string, payload: Partial<RequestForQuotationDto>): Promise<RequestForQuotationDto> {
    const body = {
      subject: payload.subject || 'Request for Quotation',
      company: payload.company || 'Altensor Default Company',
      transactionDate: toUtcIso(payload.transactionDate) || new Date().toISOString(),
      scheduleDate: toUtcIso(payload.scheduleDate),
      emailTemplateName: payload.emailTemplate || null,
      sendAttachedFiles: payload.sendAttachedFiles ?? true,
      sendDocumentPrint: Boolean(payload.sendDocumentPrint),
      messageForSupplier: payload.messageForSupplier || '',
      termsDescription: payload.terms || null,
      suppliers: (payload.suppliers || []).map((s) => ({
        supplierId: isGuid(s.supplier) ? s.supplier : EMPTY_GUID,
        supplierName: s.supplierName || s.supplier || '',
        contactName: s.contact || '',
        emailId: s.emailId || '',
        sendEmail: s.sendEmail,
      })),
      items: (payload.items || []).map(mapLineToBackend),
    };
    const res = await axiosClient.put(`/v1/buying/transactions/rfqs/${id}`, body);
    return mapRfqFromBackend(unwrap<any>(res));
  },
  async submitRfq(id: string) {
    const res = await axiosClient.post(`/v1/buying/transactions/rfqs/${id}/submit`);
    return unwrap<any>(res);
  },
  async cancelRfq(id: string) {
    const res = await axiosClient.post(`/v1/buying/transactions/rfqs/${id}/cancel`);
    return unwrap<any>(res);
  },
  async sendRfqEmails(id: string) {
    const res = await axiosClient.post(`/v1/buying/transactions/rfqs/${id}/send-emails`);
    return unwrap<any>(res);
  },

  // Supplier Quotations
  async getSupplierQuotations(params?: BuyingPaginationParams): Promise<SupplierQuotationDto[]> {
    const res = await axiosClient.get('/v1/buying/transactions/supplier-quotations', { params });
    return toList<any>(res).map(mapSqFromBackend);
  },
  async getSupplierQuotationById(id: string): Promise<SupplierQuotationDto> {
    const res = await axiosClient.get(`/v1/buying/transactions/supplier-quotations/${id}`);
    return mapSqFromBackend(unwrap<any>(res));
  },
  async createSupplierQuotation(payload: Partial<SupplierQuotationDto>): Promise<SupplierQuotationDto> {
    const body = {
      supplierId: isGuid(payload.supplier) ? payload.supplier : EMPTY_GUID,
      company: payload.company || 'Altensor Default Company',
      transactionDate: toUtcIso(payload.transactionDate) || new Date().toISOString(),
      validTill: toUtcIso(payload.validTill),
      quotationNumber: payload.quotationNumber || null,
      currency: payload.currency || 'USD',
      disableRoundedTotal: Boolean(payload.disableRoundedTotal),
      termsDescription: payload.terms || null,
      items: (payload.items || []).map(mapLineToBackend),
      taxes: payload.taxes || [],
    };
    const res = await axiosClient.post('/v1/buying/transactions/supplier-quotations', body);
    return mapSqFromBackend(unwrap<any>(res));
  },
  async updateSupplierQuotation(id: string, payload: Partial<SupplierQuotationDto>): Promise<SupplierQuotationDto> {
    const body = {
      supplierId: isGuid(payload.supplier) ? payload.supplier : EMPTY_GUID,
      company: payload.company || 'Altensor Default Company',
      transactionDate: toUtcIso(payload.transactionDate) || new Date().toISOString(),
      validTill: toUtcIso(payload.validTill),
      quotationNumber: payload.quotationNumber || null,
      currency: payload.currency || 'USD',
      disableRoundedTotal: Boolean(payload.disableRoundedTotal),
      termsDescription: payload.terms || null,
      items: (payload.items || []).map(mapLineToBackend),
      taxes: payload.taxes || [],
    };
    const res = await axiosClient.put(`/v1/buying/transactions/supplier-quotations/${id}`, body);
    return mapSqFromBackend(unwrap<any>(res));
  },
  async submitSupplierQuotation(id: string) {
    const res = await axiosClient.post(`/v1/buying/transactions/supplier-quotations/${id}/submit`);
    return unwrap<any>(res);
  },
  async cancelSupplierQuotation(id: string) {
    const res = await axiosClient.post(`/v1/buying/transactions/supplier-quotations/${id}/cancel`);
    return unwrap<any>(res);
  },
  async makePurchaseOrderFromQuotation(id: string) {
    const res = await axiosClient.post(`/v1/buying/transactions/supplier-quotations/${id}/make-purchase-order`);
    return unwrap<any>(res);
  },

  // Purchase Invoices
  async getPurchaseInvoices(params?: BuyingPaginationParams): Promise<PurchaseInvoiceDto[]> {
    const res = await axiosClient.get('/v1/buying/transactions/purchase-invoices', { params });
    return toList<any>(res).map(mapPiFromBackend);
  },
  async getPurchaseInvoiceById(id: string): Promise<PurchaseInvoiceDto> {
    const res = await axiosClient.get(`/v1/buying/transactions/purchase-invoices/${id}`);
    return mapPiFromBackend(unwrap<any>(res));
  },
  async createPurchaseInvoice(payload: Partial<PurchaseInvoiceDto>): Promise<PurchaseInvoiceDto> {
    const body = {
      supplierId: isGuid(payload.supplier) ? payload.supplier : EMPTY_GUID,
      company: payload.company || 'Altensor Default Company',
      postingDate: toUtcIso(payload.postingDate) || new Date().toISOString(),
      dueDate: toUtcIso(payload.dueDate),
      billNo: payload.billNo || null,
      billDate: toUtcIso(payload.billDate),
      isReturn: Boolean(payload.isReturn),
      currency: payload.currency || 'USD',
      setWarehouseCode: payload.setWarehouse || null,
      termsDescription: payload.terms || null,
      items: (payload.items || []).map(mapLineToBackend),
      taxes: payload.taxes || [],
    };
    const res = await axiosClient.post('/v1/buying/transactions/purchase-invoices', body);
    return mapPiFromBackend(unwrap<any>(res));
  },
  async updatePurchaseInvoice(id: string, payload: Partial<PurchaseInvoiceDto>): Promise<PurchaseInvoiceDto> {
    const body = {
      supplierId: isGuid(payload.supplier) ? payload.supplier : EMPTY_GUID,
      company: payload.company || 'Altensor Default Company',
      postingDate: toUtcIso(payload.postingDate) || new Date().toISOString(),
      dueDate: toUtcIso(payload.dueDate),
      billNo: payload.billNo || null,
      billDate: toUtcIso(payload.billDate),
      isReturn: Boolean(payload.isReturn),
      currency: payload.currency || 'USD',
      setWarehouseCode: payload.setWarehouse || null,
      termsDescription: payload.terms || null,
      items: (payload.items || []).map(mapLineToBackend),
      taxes: payload.taxes || [],
    };
    const res = await axiosClient.put(`/v1/buying/transactions/purchase-invoices/${id}`, body);
    return mapPiFromBackend(unwrap<any>(res));
  },
  async submitPurchaseInvoice(id: string) {
    const res = await axiosClient.post(`/v1/buying/transactions/purchase-invoices/${id}/submit`);
    return unwrap<any>(res);
  },
  async cancelPurchaseInvoice(id: string) {
    const res = await axiosClient.post(`/v1/buying/transactions/purchase-invoices/${id}/cancel`);
    return unwrap<any>(res);
  },

  // Material Requests
  async getMaterialRequests(params?: BuyingPaginationParams): Promise<MaterialRequestDto[]> {
    const res = await axiosClient.get('/v1/buying/transactions/material-requests', { params });
    return toList<any>(res).map(mapMrFromBackend);
  },
  async getMaterialRequestById(id: string): Promise<MaterialRequestDto> {
    const res = await axiosClient.get(`/v1/buying/transactions/material-requests/${id}`);
    return mapMrFromBackend(unwrap<any>(res));
  },
  async createMaterialRequest(payload: Partial<MaterialRequestDto>): Promise<MaterialRequestDto> {
    const body = {
      materialRequestType: String(payload.materialRequestType || 'Purchase').replace(/\s+/g, ''),
      company: payload.company || 'Altensor Default Company',
      transactionDate: toUtcIso(payload.transactionDate) || new Date().toISOString(),
      scheduleDate: toUtcIso(payload.scheduleDate),
      setWarehouseCode: payload.setWarehouse || null,
      termsDescription: payload.terms || null,
      items: (payload.items || []).map(mapLineToBackend),
    };
    const res = await axiosClient.post('/v1/buying/transactions/material-requests', body);
    return mapMrFromBackend(unwrap<any>(res));
  },
  async updateMaterialRequest(id: string, payload: Partial<MaterialRequestDto>): Promise<MaterialRequestDto> {
    const body = {
      materialRequestType: String(payload.materialRequestType || 'Purchase').replace(/\s+/g, ''),
      company: payload.company || 'Altensor Default Company',
      transactionDate: toUtcIso(payload.transactionDate) || new Date().toISOString(),
      scheduleDate: toUtcIso(payload.scheduleDate),
      setWarehouseCode: payload.setWarehouse || null,
      termsDescription: payload.terms || null,
      items: (payload.items || []).map(mapLineToBackend),
    };
    const res = await axiosClient.put(`/v1/buying/transactions/material-requests/${id}`, body);
    return mapMrFromBackend(unwrap<any>(res));
  },
  async submitMaterialRequest(id: string) {
    const res = await axiosClient.post(`/v1/buying/transactions/material-requests/${id}/submit`);
    return unwrap<any>(res);
  },
  async cancelMaterialRequest(id: string) {
    const res = await axiosClient.post(`/v1/buying/transactions/material-requests/${id}/cancel`);
    return unwrap<any>(res);
  },

  // Suppliers
  async getSuppliers(params?: BuyingPaginationParams): Promise<SupplierDto[]> {
    const res = await axiosClient.get('/v1/buying/setup/suppliers', { params });
    return toList<any>(res).map(mapSupplierFromBackend);
  },
  async getSupplierById(id: string): Promise<SupplierDto> {
    const res = await axiosClient.get(`/v1/buying/setup/suppliers/${id}`);
    return mapSupplierFromBackend(unwrap<any>(res));
  },
  async createSupplier(payload: Partial<SupplierDto>): Promise<SupplierDto> {
    const res = await axiosClient.post('/v1/buying/setup/suppliers', mapSupplierToBackend(payload));
    return mapSupplierFromBackend(unwrap<any>(res));
  },
  async updateSupplier(id: string, payload: Partial<SupplierDto>): Promise<SupplierDto> {
    const res = await axiosClient.put(`/v1/buying/setup/suppliers/${id}`, mapSupplierToBackend(payload));
    return mapSupplierFromBackend(unwrap<any>(res));
  },
  async deleteSupplier(id: string) {
    const res = await axiosClient.delete(`/v1/buying/setup/suppliers/${id}`);
    return unwrap<any>(res);
  },

  // Buying Settings (mapped 1-to-1 with AltensorBuying BuyingSettingsDto)
  async getBuyingSettings(): Promise<BuyingSettingsDto> {
    const res = await axiosClient.get('/v1/buying/setup/settings');
    const raw = unwrap<any>(res) || {};
    return {
      supplierNamingBy:
        raw.supplierNamingBy === 'NamingSeries' ? 'Naming Series' : 'Supplier Name',
      defaultSupplierGroup: raw.defaultSupplierGroupName || '',
      defaultBuyingPriceList: raw.defaultBuyingPriceListName || '',
      maintainSameRate: Boolean(raw.maintainSameRateThroughoutPurchaseCycle),
      maintainSameRateAction: raw.actionIfSameRateNotMaintained === 'Warn' ? 'Warn' : 'Stop',
      roleToOverrideStopAction: raw.roleAllowedToOverrideStopActionName || '',
      poRequired: raw.purchaseOrderRequiredForInvoiceAndReceipt === 'Yes' ? 'Yes' : 'No',
      prRequired: raw.purchaseReceiptRequiredForInvoice === 'Yes' ? 'Yes' : 'No',
      projectUpdateFrequency:
        raw.projectUpdateFrequency === 'Daily'
          ? 'Daily'
          : raw.projectUpdateFrequency === 'Weekly'
          ? 'Weekly'
          : 'Monthly',
      overOrderAllowance: Number(raw.overOrderAllowancePercentage ?? 0),
      allowMultipleItems: Boolean(raw.allowMultipleItemsWithSameCode),
      allowNegativeRatesForItems: Boolean(raw.allowNegativeRatesForItems),
      setValuationRateForRejectedMaterials: Boolean(raw.setValuationRateForRejectedMaterials),
      disableLastPurchaseRate: Boolean(raw.disableLastPurchaseRate),
      billForRejectedQuantityInPurchaseInvoice: Boolean(raw.billForRejectedQuantityInPurchaseInvoice),
      useTransactionDateExchangeRate: Boolean(raw.useTransactionDateExchangeRateForPoToInvoice),
      allowZeroQtyInSupplierQuotation: Boolean(raw.allowZeroQtyInSupplierQuotation),
      allowZeroQtyInRequestForQuotation: Boolean(raw.allowZeroQtyInRequestForQuotation),
      allowZeroQtyInPurchaseOrder: Boolean(raw.allowZeroQtyInPurchaseOrder),
      blanketOrderAllowance: Number(raw.blanketOrderAllowance ?? 0),
      backflushRawMaterialsOfSubcontractBasedOn:
        raw.backflushRawMaterialsOfSubcontractBasedOn === 'MaterialTransferredForSubcontract'
          ? 'Material Transferred for Subcontract'
          : 'BOM',
      overTransferAllowance: Number(raw.overTransferAllowancePercentage ?? 0),
      autoCreateSubcontractingOrder: Boolean(raw.autoCreateSubcontractingOrder),
      autoCreatePurchaseReceipt: Boolean(raw.autoCreatePurchaseReceipt),
      fixedEmail: raw.fixedEmail || '',
    };
  },
  async updateBuyingSettings(payload: Partial<BuyingSettingsDto>): Promise<BuyingSettingsDto> {
    const body = {
      supplierNamingBy: String(payload.supplierNamingBy || 'Supplier Name').replace(/\s+/g, ''),
      defaultSupplierGroupName: payload.defaultSupplierGroup || null,
      defaultBuyingPriceListName: payload.defaultBuyingPriceList || null,
      maintainSameRateThroughoutPurchaseCycle: Boolean(payload.maintainSameRate),
      actionIfSameRateNotMaintained: payload.maintainSameRateAction || 'Stop',
      roleAllowedToOverrideStopActionName: payload.roleToOverrideStopAction || null,
      purchaseOrderRequiredForInvoiceAndReceipt: payload.poRequired || 'No',
      purchaseReceiptRequiredForInvoice: payload.prRequired || 'No',
      projectUpdateFrequency: payload.projectUpdateFrequency || 'Monthly',
      overOrderAllowancePercentage: Number(payload.overOrderAllowance ?? 0),
      allowMultipleItemsWithSameCode: Boolean(payload.allowMultipleItems),
      allowNegativeRatesForItems: Boolean(payload.allowNegativeRatesForItems),
      setValuationRateForRejectedMaterials: Boolean(payload.setValuationRateForRejectedMaterials),
      disableLastPurchaseRate: Boolean(payload.disableLastPurchaseRate),
      billForRejectedQuantityInPurchaseInvoice: Boolean(payload.billForRejectedQuantityInPurchaseInvoice),
      useTransactionDateExchangeRateForPoToInvoice: Boolean(payload.useTransactionDateExchangeRate),
      allowZeroQtyInSupplierQuotation: Boolean(payload.allowZeroQtyInSupplierQuotation),
      allowZeroQtyInRequestForQuotation: Boolean(payload.allowZeroQtyInRequestForQuotation),
      allowZeroQtyInPurchaseOrder: Boolean(payload.allowZeroQtyInPurchaseOrder),
      blanketOrderAllowance: Number(payload.blanketOrderAllowance ?? 0),
      backflushRawMaterialsOfSubcontractBasedOn:
        payload.backflushRawMaterialsOfSubcontractBasedOn === 'Material Transferred for Subcontract'
          ? 'MaterialTransferredForSubcontract'
          : 'BOM',
      overTransferAllowancePercentage: Number(payload.overTransferAllowance ?? 0),
      autoCreateSubcontractingOrder: Boolean(payload.autoCreateSubcontractingOrder),
      autoCreatePurchaseReceipt: Boolean(payload.autoCreatePurchaseReceipt),
      fixedEmail: payload.fixedEmail || null,
    };
    await axiosClient.put('/v1/buying/setup/settings', body);
    return this.getBuyingSettings();
  },

  // Generic Setup & Scorecard CRUD helpers (with DTO mapping & GET {id} support)
  async listSetupResource(endpoint: string, params?: any): Promise<GenericMasterRecord[]> {
    const res = await axiosClient.get(`/v1/buying/${endpoint}`, { params });
    return toList<any>(res).map((r) => normalizeSetupRecordFromBackend(endpoint, r));
  },
  async getSetupResourceById(endpoint: string, id: string): Promise<GenericMasterRecord> {
    const res = await axiosClient.get(`/v1/buying/${endpoint}/${id}`);
    return normalizeSetupRecordFromBackend(endpoint, unwrap<any>(res));
  },
  async createSetupResource(endpoint: string, payload: Record<string, any>): Promise<GenericMasterRecord> {
    const res = await axiosClient.post(`/v1/buying/${endpoint}`, mapSetupPayloadToBackend(endpoint, payload));
    return normalizeSetupRecordFromBackend(endpoint, unwrap<any>(res));
  },
  async updateSetupResource(endpoint: string, id: string, payload: Record<string, any>): Promise<GenericMasterRecord> {
    const res = await axiosClient.put(
      `/v1/buying/${endpoint}/${id}`,
      mapSetupPayloadToBackend(endpoint, payload)
    );
    return normalizeSetupRecordFromBackend(endpoint, unwrap<any>(res));
  },
  async deleteSetupResource(endpoint: string, id: string) {
    const res = await axiosClient.delete(`/v1/buying/${endpoint}/${id}`);
    return unwrap<any>(res);
  },

  // Reports (supports { rows: [...] } and array responses)
  async getReport(slug: string, params?: Record<string, any>): Promise<any[]> {
    const res = await axiosClient.get(`/v1/buying/reports/${slug}`, { params });
    return toList<any>(res);
  },

  // Import Supplier Invoice
  async importSupplierInvoice(payload: Record<string, any>) {
    const res = await axiosClient.post('/v1/buying/transactions/import-supplier-invoice', payload);
    return unwrap<any>(res);
  },
  async getImportSupplierInvoiceLogs(): Promise<any[]> {
    const res = await axiosClient.get('/v1/buying/transactions/import-supplier-invoice/logs');
    return toList<any>(res);
  },

  // Metadata
  async getComments(documentType: string, documentId: string) {
    const res = await axiosClient.get(`/v1/buying/metadata/${documentType}/${documentId}/comments`);
    return toList<any>(res);
  },
  async addComment(documentType: string, documentId: string, content: string) {
    const res = await axiosClient.post(`/v1/buying/metadata/${documentType}/${documentId}/comments`, { content });
    return unwrap<any>(res);
  },
  async getConnections(documentType: string, documentId: string) {
    const res = await axiosClient.get(`/v1/buying/metadata/${documentType}/${documentId}/connections`);
    return unwrap<any>(res);
  },
};
