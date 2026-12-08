export function getDaysRemaining(dateStr) {
  if (!dateStr) return 0;
  const end = new Date(dateStr + 'T23:59:59');
  const now = new Date();
  const diff = Math.ceil((end - now) / (1000 * 60 * 60 * 24));
  return Math.max(0, diff);
}

export function getTodayIsoDate() {
  return new Date().toISOString().split('T')[0];
}

export function addDaysToIsoDate(baseDateStr, days) {
  const base = baseDateStr ? new Date(baseDateStr + 'T00:00:00') : new Date();
  base.setDate(base.getDate() + Number(days || 0));
  return base.toISOString().split('T')[0];
}
