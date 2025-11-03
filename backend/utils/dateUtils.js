/**
 * Convert ISO date string or Date object to MySQL DATE format (YYYY-MM-DD)
 * @param {string|Date|null|undefined} date - Date to convert
 * @returns {string|null} - MySQL DATE format string or null
 */
export function formatDateForMySQL(date) {
  if (!date) return null;
  
  try {
    // If it's already in YYYY-MM-DD format, return as is
    if (typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return date;
