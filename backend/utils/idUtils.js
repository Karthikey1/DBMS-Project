import { pool } from "../config/db.js";

/**
 * Returns the smallest positive integer not used in the target table's id column.
 * Example: existing ids [1,2,4] => returns 3 so that ids remain continuous when possible.
 * Falls back to max + 1 when no gaps remain.
 */
export const getNextSequentialId = async (tableName, columnName) => {
  const [rows] = await pool.query(
    `SELECT ${columnName} AS id FROM ${tableName} ORDER BY ${columnName} ASC`
  );

  let nextId = 1;
  for (const row of rows) {
    if (row.id === nextId) {
      nextId += 1;
    } else if (row.id > nextId) {
      break;
    }
  }

  return nextId;
};

