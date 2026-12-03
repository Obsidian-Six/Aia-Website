import mongoose from "mongoose";
import dotenv from "dotenv";

dotenv.config();

const globalForMongoose = globalThis;

if (!globalForMongoose.__aiaMongooseCache) {
  globalForMongoose.__aiaMongooseCache = {
    conn: null,
    promise: null,
  };
}

export async function connectDB() {
  const cache = globalForMongoose.__aiaMongooseCache;

  if (cache.conn && mongoose.connection.readyState === 1) {
    return cache.conn;
  }

  const MONGODB_URI = process.env.MONGODB_URI;

  if (!MONGODB_URI) {
    throw new Error("MONGODB_URI is missing from .env");
  }

  if (!cache.promise) {
    cache.promise = mongoose
      .connect(MONGODB_URI, {
        serverSelectionTimeoutMS: 15000,
        connectTimeoutMS: 15000,
      })
      .then((conn) => {
        console.log(`[MongoDB Connected]: ${conn.connection.host}`);
        return conn;
      })
      .catch((error) => {
        cache.promise = null;
        console.error(`[MongoDB Connection Error]: ${error.message}`);
        throw error;
      });
  }

  cache.conn = await cache.promise;
  return cache.conn;
}
