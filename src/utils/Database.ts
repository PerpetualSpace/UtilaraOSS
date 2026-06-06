import mysql from "mysql2/promise";
import { Logger } from "./Logger";

export class Database {
  private pool: mysql.Pool;
  private logger: Logger;
  private static instance: Database;

  private constructor(logger: Logger) {
    this.logger = logger;

    const config = {
      host: process.env.DB_HOST || "localhost",
      port: parseInt(process.env.DB_PORT || "3306"),
      user: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      enableKeepAlive: true,
      keepAliveInitialDelay: 0,
    };

    this.pool = mysql.createPool(config);
    this.logger.info("Database connection pool created");
  }

  public static getInstance(logger: Logger): Database {
    if (!Database.instance) {
      Database.instance = new Database(logger);
    }
    return Database.instance;
  }

  public async query<T = any>(sql: string, params?: any[]): Promise<T[]> {
    try {
      const [rows] = await this.pool.execute(sql, params);
      return rows as T[];
    } catch (error) {
      this.logger.error("Database query error:", error);
      this.logger.error("SQL:", sql);
      this.logger.error("Params:", params);
      throw error;
    }
  }

  public async execute(sql: string, params?: any[]): Promise<any> {
    try {
      const [result] = await this.pool.execute(sql, params);
      return result;
    } catch (error) {
      this.logger.error("Database execute error:", error);
      this.logger.error("SQL:", sql);
      this.logger.error("Params:", params);
      throw error;
    }
  }

  public async transaction<T>(
    callback: (connection: mysql.PoolConnection) => Promise<T>
  ): Promise<T> {
    const connection = await this.pool.getConnection();
    try {
      await connection.beginTransaction();
      const result = await callback(connection);
      await connection.commit();
      return result;
    } catch (error) {
      await connection.rollback();
      this.logger.error("Transaction error:", error);
      throw error;
    } finally {
      connection.release();
    }
  }

  public async initializeTables(): Promise<void> {
    this.logger.info("Initializing core database tables...");

    try {
      // [REMOVED] Premium guilds table — part of the premium licensing system (not included in open-source release)
      // Plugins should create their own tables via Plugin.initializeDatabase()

      this.logger.success("Core database tables initialized successfully");
    } catch (error) {
      this.logger.error("Failed to initialize core database tables:", error);
      throw error;
    }
  }

  public async close(): Promise<void> {
    await this.pool.end();
    this.logger.info("Database connection pool closed");
  }
}
