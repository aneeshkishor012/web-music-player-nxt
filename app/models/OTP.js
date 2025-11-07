import mongoose from "mongoose";
const OTPSchema = new mongoose.Schema({
    email: String,
    otp: String,
    purpose: String, // "register" / "forgot"
    expiresAt: Date,
    used: { type: Boolean, default: false }
}, { timestamps: true });
export default mongoose.models.OTP || mongoose.model("OTP", OTPSchema);
