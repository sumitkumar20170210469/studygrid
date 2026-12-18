/**
 * Returns the local calendar date formatted as YYYY-MM-DD (avoiding UTC off-by-one shifts).
 */
export function formatLocalDateYmd(dateOrMs: Date | number = new Date()): string {
  const dateObj = typeof dateOrMs === 'number' ? new Date(dateOrMs) : dateOrMs;
  const year = dateObj.getFullYear();
  const month = String(dateObj.getMonth() + 1).padStart(2, '0');
  const day = String(dateObj.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
