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
    }
    
    // Parse the date
    const dateObj = date instanceof Date ? date : new Date(date);
    
    // Check if date is valid
    if (isNaN(dateObj.getTime())) {
      return null;
    }
    
    // Format as YYYY-MM-DD
    const year = dateObj.getFullYear();
    const month = String(dateObj.getMonth() + 1).padStart(2, '0');
    const day = String(dateObj.getDate()).padStart(2, '0');
    
    return `${year}-${month}-${day}`;
  } catch (error) {
    console.error('Error formatting date:', error);
    return null;
  }
}

/**
 * Convert MySQL DATE to ISO string for API responses
 * @param {string|Date|null} date - MySQL DATE string
 * @returns {string|null} - ISO string or null
 */
export function formatDateFromMySQL(date) {
  if (!date) return null;
  return new Date(date).toISOString();
}

