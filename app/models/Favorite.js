import mongoose from "mongoose";
const FavSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    type: { type: String, enum: ["song", "album", "playlist", "artist"] },
    meta: mongoose.Schema.Types.Mixed, // store id/title/thumbnail etc.
}, { timestamps: true });
export default mongoose.models.Favorite || mongoose.model("Favorite", FavSchema);
