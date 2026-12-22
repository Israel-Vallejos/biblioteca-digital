import { readFile } from 'node:fs/promises';
import mysql from 'mysql2/promise';
import { database, dbOptions } from './database.js';

let conexion;
try {
  const schema = await readFile(new URL('../../database/schema.sql', import.meta.url), 'utf8');
  conexion = await mysql.createConnection({ ...dbOptions, database, multipleStatements: true });
  await conexion.query(schema);
  console.log(`Base de datos ${database} inicializada.`);
} catch (error) {
  console.error('Revisa backend/.env y crea la base de datos indicada en DB_NAME.', error.message);
  process.exitCode = 1;
} finally {
  if (conexion) await conexion.end();
}
