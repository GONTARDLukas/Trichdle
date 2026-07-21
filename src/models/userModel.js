import pool from "../config/db.js";
const db = pool;

async function getUsers() {
  const result = await db.query("SELECT * FROM users");
  return result.rows;
}

export default {getUsers};