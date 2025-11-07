import { connectDB } from "../../../models/db";
import OTP from "../../../models/OTP";
import User from "../../../models/User";
export default async (req, res) => {
    await connectDB();
    const { email, otp } = req.body;
    const rec = await OTP.findOne({ email, otp, used: false, expiresAt: { $gt: new Date() } });
    if (!rec) return res.status(400).json({ error: "Invalid or expired OTP" });
    rec.used = true; await rec.save();
    // mark user verified logic — add flag to user if needed
    res.json({ ok: true });
}
