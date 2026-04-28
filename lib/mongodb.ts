import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI || "";

if (!MONGODB_URI) {
  throw new Error("Please define the MONGODB_URI environment variable");
}

let cached = (global as any).mongoose;

if (!cached) {
  cached = (global as any).mongoose = { conn: null, promise: null };
}

export async function connectToDatabase() {
  if (cached.conn) {
    console.log(
      "MongoDB: using cached connection, state =",
      mongoose.connection.readyState,
    );
    return cached.conn;
  }

  if (!cached.promise) {
    console.log("MongoDB: creating new connection promise...");
    cached.promise = mongoose
      .connect(MONGODB_URI, {})
      .then((m) => {
        console.log("MongoDB: connected");
        return m;
      })
      .catch((err) => {
        console.error("MongoDB: connection error", err);
        cached.promise = null;
        throw err;
      });
  }

  cached.conn = await cached.promise;
  console.log(
    "MongoDB: connection readyState =",
    mongoose.connection.readyState,
  );
  return cached.conn;
}

export function getMongooseReadyState(): number {
  return (
    (mongoose &&
      mongoose.connection &&
      (mongoose.connection as any).readyState) ??
    0
  );
}
