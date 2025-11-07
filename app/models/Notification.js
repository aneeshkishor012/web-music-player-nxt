import mongoose from "mongoose";
const NotifSchema = new mongoose.Schema({
    userId: mongoose.Schema.Types.ObjectId,
    title: String,
    message: String,
    meta: mongoose.Schema.Types.Mixed,
    read: { type: Boolean, default: false }
}, { timestamps: true });
export default mongoose.models.Notification || mongoose.model("Notification", NotifSchema);
