type Tone = 'info' | 'danger';

interface ILogActionConfig {
  icon: string;
  tone: Tone;
}

const LOG_ACTIONS: Record<string, ILogActionConfig> = {
  create: { icon: 'plus', tone: 'info' },
  update: { icon: 'edit', tone: 'info' },
  delete: { icon: 'delete', tone: 'danger' },
  approve: { icon: 'approve', tone: 'info' },
  reject: { icon: 'reject', tone: 'danger' },
  archive: { icon: 'archive', tone: 'info' },
  restore: { icon: 'restore', tone: 'info' },
};

const FALLBACK: ILogActionConfig = {
  icon: 'edit',
  tone: 'info',
};

export function getLogAction(action: string): ILogActionConfig {
  return LOG_ACTIONS[action] ?? FALLBACK;
}