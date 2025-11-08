import mongoose from "mongoose";
const M = mongoose;

if (!global.mongoose) global.mongoose = { conn: null, promise: null };

export async function connectDB() {
    if (global.mongoose.conn) return global.mongoose.conn;

    const MONGODB_URI = process.env.MONGODB_URI;
    console.log("MONGODB_URI :: ", MONGODB_URI);

    if (!MONGODB_URI) throw new Error("Missing MONGODB_URI in .env.local");

    global.mongoose.promise = M.connect(MONGODB_URI, {
        dbName: "musicapp", // 👈 Important
    });

    global.mongoose.conn = await global.mongoose.promise;

    console.log("✅ MongoDB Connected:", global.mongoose.conn.connection.name);
    return global.mongoose.conn;
}
