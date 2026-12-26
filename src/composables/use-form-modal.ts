import { computed, type Ref,ref } from 'vue';

type Id = string | number

interface Options<TForm extends object, TEntity extends { id: Id }> {
  initialValues: () => TForm
  // must return a fresh object, so editing never mutates the table row
  toForm: (entity: TEntity) => TForm
  create: (payload: TForm) => Promise<unknown>
  update: (id: Id, payload: TForm) => Promise<unknown>
  onSuccess?: (mode: 'create' | 'update', payload: TForm) => void
}

export function useFormModal<TForm extends object, TEntity extends { id: Id }>(
  options: Options<TForm, TEntity>,
) {
  const modalRef = ref<{ open: () => void; isLoading: boolean }>();
  const form = ref(options.initialValues()) as Ref<TForm>;
  const editingId = ref<Id | null>(null);
  const isEdit = computed(() => editingId.value !== null);

  // open() = create, open(entity) = update
  function open(entity?: TEntity) {
    if (modalRef.value?.isLoading) return;
    editingId.value = entity?.id ?? null;
    form.value = entity ? options.toForm(entity) : options.initialValues();
    modalRef.value?.open();
  }

  async function action() {
    const id = editingId.value;
    const payload = { ...form.value };

    if (id === null) await options.create(payload);
    else await options.update(id, payload);

    options.onSuccess?.(id === null ? 'create' : 'update', payload);
  }

  return { modalRef, form, isEdit, open, action };
}