import bcrypt from 'bcryptjs';
import { sql } from './db';
import { normalizeBdPhone } from './phone-utils';

export interface User {
  id: number;
  role: 'consumer' | 'provider' | 'admin';
  name: string;
  phone: string;
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(
  password: string,
  hashedPassword: string
): Promise<boolean> {
  return bcrypt.compare(password, hashedPassword);
}

export async function getUserByPhone(phone: string): Promise<User | null> {
  const normalizedPhone = normalizeBdPhone(phone);
  const result = await sql.query(
    'SELECT id, role, name, phone, password_hash FROM users WHERE phone = ?',
    [normalizedPhone]
  );

  if (result.rows.length === 0) {
    return null;
  }

  const row = result.rows[0];
  return {
    id: row.id,
    role: row.role,
    name: row.name,
    phone: row.phone,
  };
}

export async function getUserById(id: number): Promise<User | null> {
  const result = await sql.query(
    'SELECT id, role, name, phone FROM users WHERE id = ?',
    [id]
  );

  if (result.rows.length === 0) {
    return null;
  }

  return result.rows[0] as User;
}

export async function createUser(
  name: string,
  phone: string,
  password: string,
  role: 'consumer' | 'provider' | 'admin' = 'consumer'
): Promise<User> {
  const normalizedPhone = normalizeBdPhone(phone);
  const passwordHash = await hashPassword(password);

  // MySQL doesn't support RETURNING, so we insert then select
  await sql.query(
    `INSERT INTO users (name, phone, password_hash, role) 
     VALUES (?, ?, ?, ?)`,
    [name, normalizedPhone, passwordHash, role]
  );

  // Get the inserted user
  const result = await sql.query(
    'SELECT id, role, name, phone FROM users WHERE phone = ?',
    [normalizedPhone]
  );

  return result.rows[0] as User;
}

export async function verifyUserCredentials(
  phone: string,
  password: string
): Promise<User | null> {
  const normalizedPhone = normalizeBdPhone(phone);
  const result = await sql.query(
    'SELECT id, role, name, phone, password_hash FROM users WHERE phone = ?',
    [normalizedPhone]
  );

  if (result.rows.length === 0) {
    return null;
  }

  const user = result.rows[0];
  const isValid = await verifyPassword(password, user.password_hash);

  if (!isValid) {
    return null;
  }

  return {
    id: user.id,
    role: user.role,
    name: user.name,
    phone: user.phone,
  };
}

