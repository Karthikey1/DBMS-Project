import { pool } from "../config/db.js";

/**
 * Returns the smallest positive integer not used in the target table's id column.
 * Example: existing ids [1,2,4] => returns 3 so that ids remain continuous when possible.
