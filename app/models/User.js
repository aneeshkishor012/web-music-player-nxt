import mongoose from "mongoose";
const UserSchema = new mongoose.Schema({
    name: String,
    email: { type: String, unique: true, required: true },
    passwordHash: String,
    phone: String,
    languagePrefs: [String],
    artistPrefs: [String],
    songTypes: [String],
    settings: {
        audioQuality: { type: String, default: "320" },
        videoQuality: { type: String, default: "720" },
        showVideo: { type: Boolean, default: false },
        theme: { type: String, default: "light" }
    }
}, { timestamps: true });
export default mongoose.models.User || mongoose.model("User", UserSchema);
