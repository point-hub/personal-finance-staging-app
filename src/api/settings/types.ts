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
import type { ACCOUNTING_JOURNALS_MODULE } from '@/pages/accounting/journals/constants';
// make:module imports

export interface ITableSetting {
  page_size: number;
  columns: Record<string, boolean>;
}

type IModuleSetting<T> = {
  [K in Extract<T[keyof T], string>]: ITableSetting;
};

export type ISettingValues =
  & IModuleSetting<typeof ACCOUNTING_JOURNALS_MODULE.SETTING_KEY>
  // make:module settings
  & IModuleSetting<typeof MASTER_CUSTOMERS_MODULE.SETTING_KEY>
  & IModuleSetting<typeof MASTER_SUPPLIERS_MODULE.SETTING_KEY>
  & IModuleSetting<typeof MASTER_ALLOCATIONS_MODULE.SETTING_KEY>
  & IModuleSetting<typeof MASTER_CHART_OF_ACCOUNTS_MODULE.SETTING_KEY>
  & IModuleSetting<typeof FINANCE_BANK_PAYMENTS_MODULE.SETTING_KEY>
  & IModuleSetting<typeof FINANCE_CASH_PAYMENTS_MODULE.SETTING_KEY>
  & IModuleSetting<typeof FINANCE_BANK_REPORT_MODULE.SETTING_KEY>
  & IModuleSetting<typeof FINANCE_CASH_REPORT_MODULE.SETTING_KEY>
  & IModuleSetting<typeof FINANCE_ALLOCATION_REPORT_MODULE.SETTING_KEY>
  & IModuleSetting<typeof ACCOUNTING_GENERAL_LEDGER_MODULE.SETTING_KEY>;

export interface ISetting {
  user: string;
  values: ISettingValues;
  created_at: string;
}