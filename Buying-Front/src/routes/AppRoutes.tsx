import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { AppLayout } from '../layout';
import {
  HomePage,
  DashboardPage,
  LoginPage,
  NotFoundPage,
  PurchaseOrderPage,
  PurchaseOrderFormPage,
  RequestForQuotationPage,
  RequestForQuotationFormPage,
  SupplierQuotationPage,
  SupplierQuotationFormPage,
  PurchaseInvoicePage,
  PurchaseInvoiceFormPage,
  MaterialRequestPage,
  MaterialRequestFormPage,
  ImportSupplierInvoicePage,
  SupplierPage,
  SupplierFormPage,
  BuyingSettingsPage,
  SetupMasterPage,
  SetupMasterFormPage,
  BuyingReportPage,
  type SetupMasterConfig,
} from '../pages';
import { ProtectedRoute } from './ProtectedRoute';

const SETUP_CONFIGS: SetupMasterConfig[] = [
  {
    basePath: '/supplier-group',
    title: 'Supplier Group',
    addLabel: 'Add Supplier Group',
    endpoint: 'setup/supplier-groups',
    fields: [
      { key: 'name', label: 'Supplier Group Name', required: true },
      { key: 'parentGroup', label: 'Parent Supplier Group' },
      { key: 'paymentTerms', label: 'Default Payment Terms Template' },
      { key: 'isGroup', label: 'Is Group', type: 'checkbox', defaultValue: false },
    ],
  },
  {
    basePath: '/item',
    title: 'Item',
    addLabel: 'Add Item',
    endpoint: 'setup/items',
    fields: [
      { key: 'itemCode', label: 'Item Code', required: true },
      { key: 'name', label: 'Item Name', required: true },
      { key: 'itemGroup', label: 'Item Group', defaultValue: 'Products' },
      { key: 'stockUom', label: 'Default Unit of Measure', defaultValue: 'Nos' },
      { key: 'standardRate', label: 'Standard Buying Rate', type: 'number', defaultValue: 0 },
      { key: 'isPurchaseItem', label: 'Allow Purchase', type: 'checkbox', defaultValue: true },
      { key: 'isStockItem', label: 'Maintain Stock', type: 'checkbox', defaultValue: true },
      { key: 'disabled', label: 'Disabled', type: 'checkbox', defaultValue: false },
    ],
  },
  {
    basePath: '/item-group',
    title: 'Item Group',
    addLabel: 'Add Item Group',
    endpoint: 'setup/item-groups',
    fields: [
      { key: 'name', label: 'Item Group Name', required: true },
      { key: 'parentItemGroup', label: 'Parent Item Group', defaultValue: 'All Item Groups' },
      { key: 'isGroup', label: 'Is Group', type: 'checkbox', defaultValue: false },
    ],
  },
  {
    basePath: '/item-price',
    title: 'Item Price',
    addLabel: 'Add Item Price',
    endpoint: 'setup/item-prices',
    fields: [
      { key: 'itemCode', label: 'Item Code', required: true },
      { key: 'uom', label: 'UOM', defaultValue: 'Nos' },
      { key: 'priceList', label: 'Price List', required: true, defaultValue: 'Standard Buying' },
      { key: 'supplier', label: 'Supplier' },
      { key: 'currency', label: 'Currency', defaultValue: 'USD' },
      { key: 'priceListRate', label: 'Rate', type: 'number', required: true, defaultValue: 0 },
      { key: 'buying', label: 'Buying', type: 'checkbox', defaultValue: true },
    ],
  },
  {
    basePath: '/price-list',
    title: 'Price List',
    addLabel: 'Add Price List',
    endpoint: 'setup/price-lists',
    hasCountriesTable: true,
    topActionLabel: 'Add / Edit Prices',
    topActionPath: '/item-price',
    fields: [
      { key: 'enabled', label: 'Enabled', type: 'checkbox', defaultValue: true },
      { key: 'name', label: 'Price List Name', required: true },
      { key: 'currency', label: 'Currency', required: true, defaultValue: 'USD' },
      { key: 'buying', label: 'Buying', type: 'checkbox', defaultValue: false },
      { key: 'selling', label: 'Selling', type: 'checkbox', defaultValue: false },
      { key: 'priceNotUomDependent', label: 'Price Not UOM Dependent', type: 'checkbox', defaultValue: false },
    ],
  },
  {
    basePath: '/product-bundle',
    title: 'Product Bundle',
    addLabel: 'Add Product Bundle',
    endpoint: 'setup/product-bundles',
    fields: [
      { key: 'name', label: 'Parent Item', required: true },
      { key: 'description', label: 'Description', type: 'textarea' },
    ],
  },
  {
    basePath: '/promotional-scheme',
    title: 'Promotional Scheme',
    addLabel: 'Add Promotional Scheme',
    endpoint: 'setup/promotional-schemes',
    fields: [
      { key: 'name', label: 'Scheme Name', required: true },
      { key: 'applyOn', label: 'Apply On', type: 'select', options: ['Item Code', 'Item Group', 'Brand', 'Transaction'], defaultValue: 'Item Code' },
      { key: 'buying', label: 'Buying', type: 'checkbox', defaultValue: true },
      { key: 'disable', label: 'Disable', type: 'checkbox', defaultValue: false },
    ],
  },
  {
    basePath: '/pricing-rule',
    title: 'Pricing Rule',
    addLabel: 'Add Pricing Rule',
    endpoint: 'setup/pricing-rules',
    fields: [
      { key: 'name', label: 'Title', required: true },
      { key: 'applyOn', label: 'Apply On', type: 'select', options: ['Item Code', 'Item Group', 'Brand', 'Transaction'], defaultValue: 'Item Code' },
      { key: 'priceOrProductDiscount', label: 'Price or Product Discount', type: 'select', options: ['Price', 'Product'], defaultValue: 'Price' },
      { key: 'discountPercentage', label: 'Discount Percentage', type: 'number', defaultValue: 0 },
      { key: 'buying', label: 'Buying', type: 'checkbox', defaultValue: true },
      { key: 'disable', label: 'Disable', type: 'checkbox', defaultValue: false },
    ],
  },
  {
    basePath: '/address',
    title: 'Address',
    addLabel: 'Add Address',
    endpoint: 'setup/addresses',
    fields: [
      { key: 'name', label: 'Address Title', required: true },
      { key: 'addressType', label: 'Address Type', type: 'select', options: ['Billing', 'Shipping', 'Office', 'Warehouse'], defaultValue: 'Billing' },
      { key: 'addressLine1', label: 'Address Line 1', required: true },
      { key: 'city', label: 'City / Town', required: true },
      { key: 'country', label: 'Country', defaultValue: 'Azerbaijan' },
      { key: 'emailId', label: 'Email Address', type: 'email' },
      { key: 'phone', label: 'Phone' },
      { key: 'isPrimaryAddress', label: 'Preferred Billing Address', type: 'checkbox', defaultValue: false },
      { key: 'isShippingAddress', label: 'Preferred Shipping Address', type: 'checkbox', defaultValue: false },
    ],
  },
  {
    basePath: '/contact',
    title: 'Contact',
    addLabel: 'Add Contact',
    endpoint: 'setup/contacts',
    fields: [
      { key: 'name', label: 'First Name', required: true },
      { key: 'lastName', label: 'Last Name' },
      { key: 'emailId', label: 'Email ID', type: 'email' },
      { key: 'mobileNo', label: 'Mobile No' },
      { key: 'companyName', label: 'Company Name' },
      { key: 'isPrimaryContact', label: 'Is Primary Contact', type: 'checkbox', defaultValue: false },
    ],
  },
  {
    basePath: '/purchase-taxes-and-charges-template',
    title: 'Purchase Taxes and Charges Template',
    addLabel: 'Add Tax Template',
    endpoint: 'setup/tax-templates',
    fields: [
      { key: 'name', label: 'Title', required: true },
      { key: 'company', label: 'Company', required: true, defaultValue: 'Altensor' },
      { key: 'taxCategory', label: 'Tax Category' },
      { key: 'isDefault', label: 'Default', type: 'checkbox', defaultValue: false },
      { key: 'disabled', label: 'Disabled', type: 'checkbox', defaultValue: false },
    ],
  },
  {
    basePath: '/terms-and-conditions',
    title: 'Terms and Conditions Template',
    addLabel: 'Add Terms Template',
    endpoint: 'setup/terms-templates',
    fields: [
      { key: 'name', label: 'Title', required: true },
      { key: 'buying', label: 'Buying', type: 'checkbox', defaultValue: true },
      { key: 'disabled', label: 'Disabled', type: 'checkbox', defaultValue: false },
      { key: 'terms', label: 'Terms and Conditions', type: 'textarea' },
    ],
  },
  {
    basePath: '/supplier-scorecard',
    title: 'Supplier Scorecard',
    addLabel: 'Add Supplier Scorecard',
    endpoint: 'scorecards',
    fields: [
      { key: 'name', label: 'Supplier', required: true },
      { key: 'period', label: 'Evaluation Period', type: 'select', options: ['Per Week', 'Per Month', 'Per Year'], defaultValue: 'Per Month' },
      { key: 'currentScore', label: 'Current Score', type: 'number', defaultValue: 0 },
      { key: 'warnRfqs', label: 'Warn RFQs', type: 'checkbox', defaultValue: false },
      { key: 'warnPos', label: 'Warn POs', type: 'checkbox', defaultValue: false },
      { key: 'preventRfqs', label: 'Prevent RFQs', type: 'checkbox', defaultValue: false },
      { key: 'preventPos', label: 'Prevent POs', type: 'checkbox', defaultValue: false },
    ],
  },
  {
    basePath: '/supplier-scorecard-variable',
    title: 'Supplier Scorecard Variable',
    addLabel: 'Add Variable',
    endpoint: 'scorecards/variables',
    fields: [
      { key: 'name', label: 'Variable Label', required: true },
      { key: 'variableName', label: 'Variable Name', required: true },
      { key: 'paramName', label: 'Path / Parameter Name' },
      { key: 'description', label: 'Description', type: 'textarea' },
    ],
  },
  {
    basePath: '/supplier-scorecard-criteria',
    title: 'Supplier Scorecard Criteria',
    addLabel: 'Add Criteria',
    endpoint: 'scorecards/criteria',
    fields: [
      { key: 'name', label: 'Criteria Name', required: true },
      { key: 'maxScore', label: 'Max Score', type: 'number', defaultValue: 100 },
      { key: 'formula', label: 'Formula', type: 'textarea' },
    ],
  },
  {
    basePath: '/supplier-scorecard-standing',
    title: 'Supplier Scorecard Standing',
    addLabel: 'Add Standing',
    endpoint: 'scorecards/standings',
    fields: [
      { key: 'name', label: 'Standing Name', required: true },
      { key: 'minGrade', label: 'Min Grade', type: 'number', defaultValue: 0 },
      { key: 'maxGrade', label: 'Max Grade', type: 'number', defaultValue: 100 },
      { key: 'warnRfqs', label: 'Warn RFQs', type: 'checkbox', defaultValue: false },
      { key: 'warnPos', label: 'Warn POs', type: 'checkbox', defaultValue: false },
      { key: 'preventRfqs', label: 'Prevent RFQs', type: 'checkbox', defaultValue: false },
      { key: 'preventPos', label: 'Prevent POs', type: 'checkbox', defaultValue: false },
    ],
  },
  {
    basePath: '/blanket-order',
    title: 'Blanket Order',
    addLabel: 'Add Blanket Order',
    endpoint: 'transactions/blanket-orders',
    fields: [
      { key: 'name', label: 'ID' },
      { key: 'supplier', label: 'Supplier', required: true },
      { key: 'company', label: 'Company', required: true, defaultValue: 'Altensor' },
      { key: 'fromDate', label: 'From Date', required: true },
      { key: 'toDate', label: 'To Date', required: true },
    ],
  },
];

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedRoute />}>
        <Route element={<AppLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/dashboard" element={<DashboardPage />} />

          {/* Buying Transactions */}
          <Route path="/purchase-order" element={<PurchaseOrderPage />} />
          <Route path="/purchase-order/new" element={<PurchaseOrderFormPage />} />
          <Route path="/purchase-order/:id" element={<PurchaseOrderFormPage />} />

          <Route path="/request-for-quotation" element={<RequestForQuotationPage />} />
          <Route path="/request-for-quotation/new" element={<RequestForQuotationFormPage />} />
          <Route path="/request-for-quotation/:id" element={<RequestForQuotationFormPage />} />

          <Route path="/supplier-quotation" element={<SupplierQuotationPage />} />
          <Route path="/supplier-quotation/new" element={<SupplierQuotationFormPage />} />
          <Route path="/supplier-quotation/:id" element={<SupplierQuotationFormPage />} />

          <Route path="/purchase-invoice" element={<PurchaseInvoicePage />} />
          <Route path="/purchase-invoice/new" element={<PurchaseInvoiceFormPage />} />
          <Route path="/purchase-invoice/:id" element={<PurchaseInvoiceFormPage />} />

          <Route path="/material-request" element={<MaterialRequestPage />} />
          <Route path="/material-request/new" element={<MaterialRequestFormPage />} />
          <Route path="/material-request/:id" element={<MaterialRequestFormPage />} />

          <Route path="/import-supplier-invoice" element={<ImportSupplierInvoicePage />} />

          {/* Supplier & Settings */}
          <Route path="/supplier" element={<SupplierPage />} />
          <Route path="/supplier/new" element={<SupplierFormPage />} />
          <Route path="/supplier/:id" element={<SupplierFormPage />} />

          <Route path="/settings" element={<BuyingSettingsPage />} />

          {/* Setup & Scorecard Master Pages (List + Full-page New/Detail) */}
          {SETUP_CONFIGS.map((config) => (
            <React.Fragment key={config.basePath}>
              <Route path={config.basePath} element={<SetupMasterPage config={config} />} />
              <Route path={`${config.basePath}/new`} element={<SetupMasterFormPage config={config} />} />
              <Route path={`${config.basePath}/:id`} element={<SetupMasterFormPage config={config} />} />
            </React.Fragment>
          ))}

          {/* 15 Buying Reports */}
          <Route path="/reports/:reportSlug" element={<BuyingReportPage />} />

          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
