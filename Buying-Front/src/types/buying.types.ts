export type BuyingDocStatus =
  | 'Draft'
  | 'Submitted'
  | 'On Hold'
  | 'To Receive and Bill'
  | 'To Bill'
  | 'To Receive'
  | 'Completed'
  | 'Cancelled'
  | 'Closed'
  | 'Delivered'
  | 'Paid'
  | 'Partly Paid'
  | 'Unpaid'
  | 'Overdue'
  | 'Return'
  | 'Debit Note Issued';

export type BuyingViewMode = 'list' | 'report' | 'dashboard' | 'kanban';

export interface BuyingPaginationParams {
  page?: number;
  pageSize?: number;
  search?: string;
  status?: string;
  supplierId?: string;
  company?: string;
  fromDate?: string;
  toDate?: string;
}

export interface ApiListResponse<T> {
  items: T[];
  totalCount: number;
  page: number;
  pageSize: number;
}

export interface BuyingDashboardData {
  purchaseOrdersCount: number;
  totalPurchaseAmount: number;
  averageOrderValue: number;
  monthlyTrends: Array<{
    month: string;
    value: number;
    count?: number;
  }>;
}

export interface BuyingLineItem {
  id?: string;
  itemCode: string;
  itemName?: string;
  description?: string;
  scheduleDate?: string;
  qty: number;
  uom: string;
  rate: number;
  amount: number;
  warehouse?: string;
  receivedQty?: number;
  billedAmt?: number;
}

export interface BuyingTaxRow {
  id?: string;
  chargeType: 'On Net Total' | 'Actual' | 'On Previous Row Amount' | 'On Previous Row Total';
  accountHead: string;
  description?: string;
  rate: number;
  netAmount?: number;
  taxAmount: number;
  total: number;
}

export interface PaymentScheduleRow {
  id?: string;
  paymentTerm?: string;
  description?: string;
  dueDate: string;
  invoicePortion: number;
  paymentAmount: number;
}

export interface PurchaseOrderDto {
  id: string;
  name: string; // e.g. PUR-ORD-2026-00001
  namingSeries: string;
  supplierId?: string;
  supplier: string;
  supplierName: string;
  orderConfirmationNo?: string;
  transactionDate: string;
  scheduleDate?: string;
  company: string;
  isSubcontracted: boolean;
  currency: string;
  priceList?: string;
  setWarehouse?: string;
  status: BuyingDocStatus;
  advancePaymentStatus?: 'Not Initiated' | 'Initiated' | 'Partially Paid' | 'Fully Paid';
  perBilled: number;
  perReceived: number;
  totalQty: number;
  total: number;
  taxCategory?: string;
  taxesAndChargesTemplate?: string;
  shippingRule?: string;
  incoterm?: string;
  totalTaxesAndCharges: number;
  grandTotal: number;
  roundingAdjustment: number;
  roundedTotal: number;
  disableRoundedTotal: boolean;
  advancePaid: number;
  inWords?: string;
  supplierAddress?: string;
  contactPerson?: string;
  dispatchAddress?: string;
  shippingAddress?: string;
  billingAddress?: string;
  paymentTermsTemplate?: string;
  tcName?: string;
  terms?: string;
  items: BuyingLineItem[];
  taxes: BuyingTaxRow[];
  paymentSchedule: PaymentScheduleRow[];
  createdAt?: string;
  updatedAt?: string;
}

export interface RequestForQuotationDto {
  id: string;
  name: string; // PUR-RFQ-2026-00001
  namingSeries: string;
  company: string;
  transactionDate: string;
  scheduleDate?: string;
  status: 'Draft' | 'Submitted' | 'Cancelled';
  suppliers: Array<{
    id?: string;
    supplier: string;
    supplierName?: string;
    contact?: string;
    emailId?: string;
    sendEmail: boolean;
  }>;
  items: BuyingLineItem[];
  emailTemplate?: string;
  sendAttachedFiles: boolean;
  sendDocumentPrint: boolean;
  subject: string;
  messageForSupplier: string;
  billingAddress?: string;
  shippingAddress?: string;
  tcName?: string;
  terms?: string;
  createdAt?: string;
}

export interface SupplierQuotationDto {
  id: string;
  name: string; // PUR-SQTN-2026-00001
  namingSeries: string;
  supplier: string;
  supplierName: string;
  company: string;
  status: 'Draft' | 'Submitted' | 'Stopped' | 'Cancelled' | 'Expired';
  transactionDate: string;
  validTill?: string;
  quotationNumber?: string;
  currency: string;
  priceList?: string;
  totalQty: number;
  total: number;
  totalTaxesAndCharges: number;
  grandTotal: number;
  roundingAdjustment: number;
  roundedTotal: number;
  disableRoundedTotal: boolean;
  taxCategory?: string;
  taxesAndChargesTemplate?: string;
  shippingRule?: string;
  incoterm?: string;
  supplierAddress?: string;
  contactPerson?: string;
  tcName?: string;
  terms?: string;
  items: BuyingLineItem[];
  taxes: BuyingTaxRow[];
  createdAt?: string;
}

export interface PurchaseInvoiceDto {
  id: string;
  name: string; // ACC-PINV-2026-00001
  namingSeries: string;
  supplier: string;
  supplierName: string;
  company: string;
  postingDate: string;
  postingTime?: string;
  setPostingTime: boolean;
  dueDate?: string;
  isPaid: boolean;
  isReturn: boolean;
  applyTds: boolean;
  billNo?: string;
  billDate?: string;
  updateStock: boolean;
  setWarehouse?: string;
  isSubcontracted: boolean;
  currency: string;
  priceList?: string;
  status: BuyingDocStatus;
  totalQty: number;
  total: number;
  totalTaxesAndCharges: number;
  grandTotal: number;
  roundingAdjustment: number;
  roundedTotal: number;
  disableRoundedTotal: boolean;
  totalAdvance: number;
  outstandingAmount: number;
  useCompanyRoundoffCostCenter: boolean;
  inWords?: string;
  supplierAddress?: string;
  contactPerson?: string;
  shippingAddress?: string;
  billingAddress?: string;
  paymentTermsTemplate?: string;
  tcName?: string;
  terms?: string;
  items: BuyingLineItem[];
  taxes: BuyingTaxRow[];
  createdAt?: string;
}

export interface MaterialRequestDto {
  id: string;
  name: string; // MAT-MR-2026-00001
  namingSeries: string;
  materialRequestType: 'Purchase' | 'Material Transfer' | 'Material Issue' | 'Manufacture' | 'Customer Provided';
  company: string;
  transactionDate: string;
  scheduleDate: string;
  setWarehouse?: string;
  status: 'Draft' | 'Pending' | 'Partially Ordered' | 'Ordered' | 'Issued' | 'Transferred' | 'Received' | 'Cancelled' | 'Stopped';
  perOrdered: number;
  perReceived: number;
  items: BuyingLineItem[];
  tcName?: string;
  terms?: string;
  createdAt?: string;
}

export interface SupplierDto {
  id: string;
  name: string;
  supplierName: string;
  supplierType: 'Company' | 'Individual' | 'Partnership';
  alias?: string;
  supplierGroup?: string;
  country?: string;
  defaultCurrency?: string;
  defaultBankAccount?: string;
  defaultPriceList?: string;
  paymentTerms?: string;
  taxId?: string;
  taxCategory?: string;
  isTransporter: boolean;
  isInternalSupplier: boolean;
  allowPurchaseInvoiceWithoutOrder: boolean;
  allowPurchaseInvoiceWithoutReceipt: boolean;
  disabled: boolean;
  isFrozen: boolean;
  onHold: boolean;
  holdType?: string;
  releaseDate?: string;
  website?: string;
  emailId?: string;
  supplierDetails?: string;
  accounts?: Array<{
    company: string;
    account: string;
    advanceAccount?: string;
  }>;
  status?: 'Active' | 'Disabled' | 'On Hold';
  createdAt?: string;
}

export interface BuyingSettingsDto {
  supplierNamingBy: 'Supplier Name' | 'Naming Series';
  defaultSupplierGroup?: string;
  defaultBuyingPriceList?: string;
  maintainSameRate: boolean;
  maintainSameRateAction: 'Stop' | 'Warn';
  roleToOverrideStopAction?: string;
  poRequired: 'No' | 'Yes';
  prRequired: 'No' | 'Yes';
  projectUpdateFrequency: 'Daily' | 'Weekly' | 'Monthly';
  overOrderAllowance: number;
  allowMultipleItems: boolean;
  allowNegativeRatesForItems: boolean;
  setValuationRateForRejectedMaterials: boolean;
  disableLastPurchaseRate: boolean;
  billForRejectedQuantityInPurchaseInvoice: boolean;
  useTransactionDateExchangeRate: boolean;
  allowZeroQtyInSupplierQuotation: boolean;
  allowZeroQtyInRequestForQuotation: boolean;
  allowZeroQtyInPurchaseOrder: boolean;
  blanketOrderAllowance: number;
  backflushRawMaterialsOfSubcontractBasedOn: 'BOM' | 'Material Transferred for Subcontract';
  overTransferAllowance: number;
  autoCreateSubcontractingOrder: boolean;
  autoCreatePurchaseReceipt: boolean;
  fixedEmail?: string;
}

export interface GenericMasterRecord {
  id: string;
  name: string;
  title?: string;
  code?: string;
  description?: string;
  status?: string;
  isActive?: boolean;
  disabled?: boolean;
  createdAt?: string;
  [key: string]: any;
}
