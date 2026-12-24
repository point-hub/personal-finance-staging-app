
import { watchDebounced } from '@vueuse/core';
import { computed, reactive, ref } from 'vue';

import { findSettingByUserApi } from '@/api/settings/find-by-user.api';
import type { ITableSetting } from '@/api/settings/types';
import { updateSettingByUserApi } from '@/api/settings/update-by-user.api';
import { newIdempotencyKey } from '@/utils/idempotency';

interface IColumn {
  label: string;
  isVisible: boolean;
  isSelectable: boolean;
}

interface IPageSizeOption {
  size: number;
  label: string;
}

interface IOptions {
  settingKey?: string;
  columns: Record<string, IColumn>;
}

export function useTableSetting(options: IOptions) {
  const isOpen = ref(false);
  const isLoading = ref(false);
  const isSaving = ref(false);
  const isInitialized = ref(false);

  const pageSizeOptions: [IPageSizeOption, ...IPageSizeOption[]] = [
    { size: 10, label: '10' },
    { size: 25, label: '25' },
    { size: 50, label: '50' },
    { size: 100, label: '100' },
  ];

  const pageSize = ref<IPageSizeOption>(pageSizeOptions[0]);

  const columns = reactive<Record<string, IColumn>>(
    Object.fromEntries(
      Object.entries(options.columns).map(([key, column]) => [
        key,
        { ...column },
      ]),
    ),
  );

  const initialColumns = Object.fromEntries(
    Object.entries(options.columns).map(([key, column]) => [
      key,
      { ...column },
    ]),
  );

  const lastSavedSetting = ref('');

  const toggle = () => {
    isOpen.value = !isOpen.value;
  };

  const open = () => {
    isOpen.value = true;
  };

  const close = () => {
    isOpen.value = false;
  };

  const getSettingValue = (): ITableSetting => ({
    columns: Object.fromEntries(
      Object.entries(columns).map(([key, column]) => [
        key,
        column.isVisible,
      ]),
    ),
    page_size: pageSize.value.size,
  });

  const getSettingSnapshot = (): string => {
    return JSON.stringify(getSettingValue());
  };

  const visibleColumns = computed(() => {
    return Object.keys(columns)
      .filter((key) => columns[key]?.isVisible)
      .join(',');
  });

  const countVisibleColumns = computed(() => {
    return Object.values(columns).filter(
      (column) => column.isVisible,
    ).length;
  });

  const loadSetting = async () => {
    isLoading.value = true;
    isInitialized.value = false;

    if (!options.settingKey) {
      return;
    }

    try {
      const response = await findSettingByUserApi<ITableSetting>(
        options.settingKey,
      );

      if (response) {
        Object.entries(response.columns ?? {}).forEach(([key, isVisible]) => {
          if (columns[key]?.isSelectable) {
            columns[key].isVisible = isVisible;
          }
        });

        const savedPageSize = pageSizeOptions.find(
          (option) => option.size === response.page_size,
        );

        if (savedPageSize) {
          pageSize.value = savedPageSize;
        }
      }
    } finally {
      lastSavedSetting.value = getSettingSnapshot();
      isInitialized.value = true;
      isLoading.value = false;
    }
  };

  const saveSetting = async () => {
    if (!isInitialized.value || isLoading.value || isSaving.value || !options.settingKey) {
      return;
    }

    const value = getSettingValue();
    const snapshot = JSON.stringify(value);

    if (snapshot === lastSavedSetting.value) {
      return;
    }

    isSaving.value = true;

    try {
      await updateSettingByUserApi(
        options.settingKey,
        value,
        newIdempotencyKey(),
      );

      lastSavedSetting.value = snapshot;
    } finally {
      isSaving.value = false;
    }
  };

  watchDebounced(
    getSettingSnapshot,
    () => {
      void saveSetting();
    },
    { debounce: 500 },
  );

  const resetTableSetting = () => {
    pageSize.value = pageSizeOptions[0];

    Object.entries(initialColumns).forEach(([key, column]) => {
      if (columns[key]) {
        columns[key].isVisible = column.isVisible;
      }
    });
  };

  return {
    isOpen,
    isLoading,
    isSaving,
    open,
    close,
    toggle,
    columns,
    visibleColumns,
    countVisibleColumns,
    pageSize,
    pageSizeOptions,
    loadSetting,
    saveSetting,
    resetTableSetting,
  };
}
