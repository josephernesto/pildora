import * as SQLite from "expo-sqlite";

export const db = SQLite.openDatabaseSync("pildora.db");

export const run = (sql: string, params: (string | number | null)[] = []) => db.runSync(sql, params);
export const all = <T>(sql: string, params: (string | number | null)[] = []) => db.getAllSync<T>(sql, params);
export const first = <T>(sql: string, params: (string | number | null)[] = []) => db.getFirstSync<T>(sql, params);
