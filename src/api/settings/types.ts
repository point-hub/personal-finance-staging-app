import type { ACCOUNTING_GENERAL_LEDGER_MODULE } from '@/pages/accounting/general-ledger/constants';
import type { FINANCE_ALLOCATION_REPORT_MODULE } from '@/pages/finance/allocation-report/constants';
import type { FINANCE_BANK_PAYMENTS_MODULE } from '@/pages/finance/bank-payments/constants';
import type { FINANCE_BANK_REPORT_MODULE } from '@/pages/finance/bank-report/constants';
import type { FINANCE_CASH_PAYMENTS_MODULE } from '@/pages/finance/cash-payments/constants';
import type { FINANCE_CASH_REPORT_MODULE } from '@/pages/finance/cash-report/constants';
import type { MASTER_ALLOCATIONS_MODULE } from '@/pages/master/allocations/constants';
import type { MASTER_CHART_OF_ACCOUNTS_MODULE } from '@/pages/master/chart-of-accounts/constants';
import type { MASTER_CUSTOMERS_MODULE } from '@/pages/master/customers/constants';
import type { MASTER_SUPPLIERS_MODULE } from '@/pages/master/suppliers/constants';

export interface ITableSetting {
  page_size: number;
  columns: Record<string, boolean>;
}

export interface ISettingValues {
  // Master Customers
  [MASTER_CUSTOMERS_MODULE.SETTING_KEY.LIST_TABLE]: ITableSetting;
  [MASTER_CUSTOMERS_MODULE.SETTING_KEY.AUDIT_TABLE]: ITableSetting;
  [MASTER_CUSTOMERS_MODULE.SETTING_KEY.HISTORY_TABLE]: ITableSetting;
  // Master Suppliers
  [MASTER_SUPPLIERS_MODULE.SETTING_KEY.LIST_TABLE]: ITableSetting;
  [MASTER_SUPPLIERS_MODULE.SETTING_KEY.AUDIT_TABLE]: ITableSetting;
  [MASTER_SUPPLIERS_MODULE.SETTING_KEY.HISTORY_TABLE]: ITableSetting;
  // Master Allocations
  [MASTER_ALLOCATIONS_MODULE.SETTING_KEY.LIST_TABLE]: ITableSetting;
  [MASTER_ALLOCATIONS_MODULE.SETTING_KEY.AUDIT_TABLE]: ITableSetting;
  [MASTER_ALLOCATIONS_MODULE.SETTING_KEY.HISTORY_TABLE]: ITableSetting;
  // Master Chart of Accounts
  [MASTER_CHART_OF_ACCOUNTS_MODULE.SETTING_KEY.LIST_TABLE]: ITableSetting;
  [MASTER_CHART_OF_ACCOUNTS_MODULE.SETTING_KEY.AUDIT_TABLE]: ITableSetting;
  [MASTER_CHART_OF_ACCOUNTS_MODULE.SETTING_KEY.HISTORY_TABLE]: ITableSetting;
  // Finance Bank Payments
  [FINANCE_BANK_PAYMENTS_MODULE.SETTING_KEY.LIST_TABLE]: ITableSetting;
  [FINANCE_BANK_PAYMENTS_MODULE.SETTING_KEY.AUDIT_TABLE]: ITableSetting;
  [FINANCE_BANK_PAYMENTS_MODULE.SETTING_KEY.HISTORY_TABLE]: ITableSetting;
  // Finance Cash Payments
  [FINANCE_CASH_PAYMENTS_MODULE.SETTING_KEY.LIST_TABLE]: ITableSetting;
  [FINANCE_CASH_PAYMENTS_MODULE.SETTING_KEY.AUDIT_TABLE]: ITableSetting;
  [FINANCE_CASH_PAYMENTS_MODULE.SETTING_KEY.HISTORY_TABLE]: ITableSetting;
  // Finance Bank Report
  [FINANCE_BANK_REPORT_MODULE.SETTING_KEY.LIST_TABLE]: ITableSetting;
  // Finance Cash Report
  [FINANCE_CASH_REPORT_MODULE.SETTING_KEY.LIST_TABLE]: ITableSetting;
  // Finance Allocation Report
  [FINANCE_ALLOCATION_REPORT_MODULE.SETTING_KEY.LIST_TABLE]: ITableSetting;
  // Accounting General Ledger
  [ACCOUNTING_GENERAL_LEDGER_MODULE.SETTING_KEY.LIST_TABLE]: ITableSetting;
}

export interface ISetting {
  user: string;
  values: ISettingValues;
  created_at: string;
}