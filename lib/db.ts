import mysql from 'mysql2/promise';

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL environment variable is not set');
}

// Parse MySQL connection string
// Format: mysql+mysqlconnector://user:password@host:port/database
// or: mysql://user:password@host:port/database
function parseConnectionString(url: string) {
  // Remove mysql+mysqlconnector:// or mysql:// prefix
  const cleanUrl = url.replace(/^mysql\+mysqlconnector:\/\//, '').replace(/^mysql:\/\//, '');

  // Parse user:password@host:port/database
  const match = cleanUrl.match(/^([^:]+):([^@]+)@([^:]+):(\d+)\/(.+)$/) ||
    cleanUrl.match(/^([^:]+):([^@]+)@([^:]+):(\d+)$/) ||
    cleanUrl.match(/^([^:]+):([^@]+)@([^\/]+)\/(.+)$/) ||
    cleanUrl.match(/^([^:]+):([^@]+)@(.+)$/);

  if (!match) {
    throw new Error('Invalid DATABASE_URL format');
  }

  const user = match[1];
  const password = match[2];
  const host = match[3];
  const port = match[4] ? parseInt(match[4], 10) : 3306;
  const database = match[5] || 'service_marketplace'; // Default database name

  return {
    host,
    port,
    user,
    password,
    database,
    waitForConnections: true,
    connectionLimit: 50,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0,
  };
}

const config = parseConnectionString(process.env.DATABASE_URL);

// Use a global singleton pattern to prevent multiple pools in development
declare global {
  var __mysqlPool: mysql.Pool | undefined;
}

let pool: mysql.Pool;

if (process.env.NODE_ENV === 'production') {
  pool = mysql.createPool(config);
} else {
  // In development, reuse the pool to prevent "too many connections"
  if (!global.__mysqlPool) {
    global.__mysqlPool = mysql.createPool(config);

    // Test connection only once
    global.__mysqlPool.getConnection()
      .then((connection) => {
        console.log('✅ Database connected successfully');
        connection.release();
      })
      .catch((err) => {
        console.error('❌ Database connection error:', err);
      });
  }
  pool = global.__mysqlPool;
}

// Create a compatible interface that works like pg
const sql = {
  // Execute query (returns [rows, fields])
  async execute(query: string, params?: any[]): Promise<[any[], any]> {
    return pool.execute(query, params || []);
  },

  // Query method compatible with pg syntax (returns { rows })
  async query(query: string, params?: any[]): Promise<{ rows: any[] }> {
    const [rows] = await pool.execute(query, params || []);
    return { rows: Array.isArray(rows) ? rows : [rows] };
  },

  // Get connection for transactions
  async getConnection(): Promise<mysql.PoolConnection> {
    return pool.getConnection();
  },
};

export { sql, pool };

// Helper function for transactions
export async function withTransaction<T>(
  callback: (connection: mysql.PoolConnection) => Promise<T>
): Promise<T> {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const result = await callback(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
