import { logger } from "../utils/logger.js";
import { MongoClient } from "mongodb";

export class TenantsDB {
  private static instance: TenantsDB;
  private client: MongoClient;

  private constructor() {
    const uri = process.env.TENANTS_DB_URI;
    if (!uri) {
      throw new Error("TENANTS_DB_URI is not defined in environment variables");
    }
    this.client = new MongoClient(uri, {
      maxPoolSize: 50,
      minPoolSize: 5,
      maxIdleTimeMS: 30000,
      waitQueueTimeoutMS: 10000,
      serverSelectionTimeoutMS: 5000,
    });
  }

  public static getInstance(): TenantsDB {
    if (!TenantsDB.instance) {
      TenantsDB.instance = new TenantsDB();
    }
    return TenantsDB.instance;
  }

  public async connect(): Promise<void> {
    try {
      await this.client.connect();
      logger.info("Connected to tenants database");
    } catch (error) {
      logger.error("Failed to connect to tenants database:", error);
      throw error;
    }
  }

  public getClient(): MongoClient {
    return this.client;
  }

  public getDb(dbName: string) {
    return this.client.db(dbName);
  }
  
  public async createCollection(dbName: string, collectionName: string): Promise<void> {
    try {
      const db = this.getDb(dbName);
      await db.createCollection(collectionName);
      logger.info(`Created collection ${collectionName} in database ${dbName}`);
    } catch (error) {
      logger.error(`Failed to create collection ${collectionName} in database ${dbName}:`, error);
      throw error;
    }
  }

  public async insertDocument(dbName: string, collectionName: string, document: any): Promise<void> {
    try {
      const db = this.getDb(dbName);
      const collection = db.collection(collectionName);
      await collection.insertOne(document);
      logger.info(`Inserted document into ${collectionName} in database ${dbName}`);
    } catch (error) {
      logger.error(`Failed to insert document into ${collectionName} in database ${dbName}:`, error);
      throw error;
    }
  }

  public async getDocuments(dbName: string, collectionName: string, query: any = {}, options: any = {}): Promise<any[]> {
    try {
      const db = this.getDb(dbName);
      const collection = db.collection(collectionName);
      const documents = await collection.find(query, options).toArray()
      logger.info(`Fetched documents from ${collectionName} in database ${dbName}`);
      return documents;
    } catch (error) {
      logger.error(`Failed to fetch documents from ${collectionName} in database ${dbName}:`, error);
      throw error;
    }
  }

  public async getDocumentCount(dbName: string, collectionName: string, query: any = {}): Promise<number> {
    try {
      const db = this.getDb(dbName);
      const collection = db.collection(collectionName);
      const count = await collection.countDocuments(query);
      logger.info(`Counted documents in ${collectionName} in database ${dbName}`);
      return count;
    } catch (error) {
      logger.error(`Failed to count documents in ${collectionName} in database ${dbName}:`, error);
      throw error;
    }
  }

  public async dropDatabase(dbName: string): Promise<void> {
    try {
      const db = this.getDb(dbName);
      await db.dropDatabase();
      logger.info(`Dropped database ${dbName}`);
    } catch (error) {
      logger.error(`Failed to drop database ${dbName}:`, error);
      throw error;
    }
  }

  public async listDatabases(): Promise<string[]> {
    try {
      const adminDb = this.getDb("admin");
      const dbs = await adminDb.admin().listDatabases();
      return dbs.databases.map((db) => db.name);
    } catch (error) {
      logger.error("Failed to list databases:", error);
      throw error;
    }
  }

  public async close(): Promise<void> {
    try {
      await this.client.close();
      logger.info("Closed connection to tenants database");
    } catch (error) {
      logger.error("Failed to close connection to tenants database:", error);
      throw error;
    }
  }
}
