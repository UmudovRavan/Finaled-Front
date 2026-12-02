import { axiosClient } from './axiosClient';
import type {
  BuyingDashboardData,
  BuyingPaginationParams,
  BuyingSettingsDto,
  GenericMasterRecord,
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
  if (Array.isArray(payload?.data)) return payload.data;
  return [];
};

export const buyingService = {
  // Workspace & Dashboard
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
    return toList<PurchaseOrderDto>(res);
  },
  async getPurchaseOrderById(id: string): Promise<PurchaseOrderDto> {
    const res = await axiosClient.get(`/v1/buying/transactions/purchase-orders/${id}`);
    return unwrap<PurchaseOrderDto>(res);
  },
  async createPurchaseOrder(payload: Partial<PurchaseOrderDto>): Promise<PurchaseOrderDto> {
    const res = await axiosClient.post('/v1/buying/transactions/purchase-orders', payload);
    return unwrap<PurchaseOrderDto>(res);
  },
  async updatePurchaseOrder(id: string, payload: Partial<PurchaseOrderDto>): Promise<PurchaseOrderDto> {
    const res = await axiosClient.put(`/v1/buying/transactions/purchase-orders/${id}`, payload);
    return unwrap<PurchaseOrderDto>(res);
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
    return toList<RequestForQuotationDto>(res);
  },
  async getRfqById(id: string): Promise<RequestForQuotationDto> {
    const res = await axiosClient.get(`/v1/buying/transactions/rfqs/${id}`);
    return unwrap<RequestForQuotationDto>(res);
  },
  async createRfq(payload: Partial<RequestForQuotationDto>): Promise<RequestForQuotationDto> {
    const res = await axiosClient.post('/v1/buying/transactions/rfqs', payload);
    return unwrap<RequestForQuotationDto>(res);
  },
  async updateRfq(id: string, payload: Partial<RequestForQuotationDto>): Promise<RequestForQuotationDto> {
    const res = await axiosClient.put(`/v1/buying/transactions/rfqs/${id}`, payload);
    return unwrap<RequestForQuotationDto>(res);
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
    return toList<SupplierQuotationDto>(res);
  },
  async getSupplierQuotationById(id: string): Promise<SupplierQuotationDto> {
    const res = await axiosClient.get(`/v1/buying/transactions/supplier-quotations/${id}`);
    return unwrap<SupplierQuotationDto>(res);
  },
  async createSupplierQuotation(payload: Partial<SupplierQuotationDto>): Promise<SupplierQuotationDto> {
    const res = await axiosClient.post('/v1/buying/transactions/supplier-quotations', payload);
    return unwrap<SupplierQuotationDto>(res);
  },
  async updateSupplierQuotation(id: string, payload: Partial<SupplierQuotationDto>): Promise<SupplierQuotationDto> {
    const res = await axiosClient.put(`/v1/buying/transactions/supplier-quotations/${id}`, payload);
    return unwrap<SupplierQuotationDto>(res);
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

  // Suppliers
  async getSuppliers(params?: BuyingPaginationParams): Promise<SupplierDto[]> {
    const res = await axiosClient.get('/v1/buying/setup/suppliers', { params });
    return toList<SupplierDto>(res);
  },
  async getSupplierById(id: string): Promise<SupplierDto> {
    const res = await axiosClient.get(`/v1/buying/setup/suppliers/${id}`);
    return unwrap<SupplierDto>(res);
  },
  async createSupplier(payload: Partial<SupplierDto>): Promise<SupplierDto> {
    const res = await axiosClient.post('/v1/buying/setup/suppliers', payload);
    return unwrap<SupplierDto>(res);
  },
  async updateSupplier(id: string, payload: Partial<SupplierDto>): Promise<SupplierDto> {
    const res = await axiosClient.put(`/v1/buying/setup/suppliers/${id}`, payload);
    return unwrap<SupplierDto>(res);
  },
  async deleteSupplier(id: string) {
    const res = await axiosClient.delete(`/v1/buying/setup/suppliers/${id}`);
    return unwrap<any>(res);
  },

  // Buying Settings
  async getBuyingSettings(): Promise<BuyingSettingsDto> {
    const res = await axiosClient.get('/v1/buying/setup/settings');
    return unwrap<BuyingSettingsDto>(res);
  },
  async updateBuyingSettings(payload: Partial<BuyingSettingsDto>): Promise<BuyingSettingsDto> {
    const res = await axiosClient.put('/v1/buying/setup/settings', payload);
    return unwrap<BuyingSettingsDto>(res);
  },

  // Generic Setup & Scorecard CRUD helpers
  async listSetupResource(endpoint: string, params?: any): Promise<GenericMasterRecord[]> {
    const res = await axiosClient.get(`/v1/buying/${endpoint}`, { params });
    return toList<GenericMasterRecord>(res);
  },
  async createSetupResource(endpoint: string, payload: Record<string, any>): Promise<GenericMasterRecord> {
    const res = await axiosClient.post(`/v1/buying/${endpoint}`, payload);
    return unwrap<GenericMasterRecord>(res);
  },
  async updateSetupResource(endpoint: string, id: string, payload: Record<string, any>): Promise<GenericMasterRecord> {
    const res = await axiosClient.put(`/v1/buying/${endpoint}/${id}`, payload);
    return unwrap<GenericMasterRecord>(res);
  },
  async deleteSetupResource(endpoint: string, id: string) {
    const res = await axiosClient.delete(`/v1/buying/${endpoint}/${id}`);
    return unwrap<any>(res);
  },

  // Reports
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

  // Metadata (Comments, Activity, Connections)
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

export type { PurchaseInvoiceDto };
