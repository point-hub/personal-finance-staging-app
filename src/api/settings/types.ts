import type { MASTER_EXAMPLES_MODULE } from '@/pages/master/examples/constants';

export interface ITableSetting {
  page_size: number;
  columns: Record<string, boolean>;
}

export interface ISettingValues {
  [MASTER_EXAMPLES_MODULE.SETTING_KEY.LIST_TABLE]: ITableSetting;
  [MASTER_EXAMPLES_MODULE.SETTING_KEY.AUDIT_TABLE]: ITableSetting;
  [MASTER_EXAMPLES_MODULE.SETTING_KEY.HISTORY_TABLE]: ITableSetting;
}

export interface ISetting {
  user: string;
  values: ISettingValues;
  created_at: string;
}