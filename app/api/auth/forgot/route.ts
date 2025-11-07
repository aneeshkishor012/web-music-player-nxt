// create an OTP for forgot password and create in-app notification
import { connectDB } from "../../../models/db";
import OTP from "../../../models/OTP";
import User from "../../../models/User";
import Notification from "../../../models/Notification";
export default async function handler(req, res) {
    await connectDB();
    const { email } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: "No user" });
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 1000 * 60 * 10);
    await OTP.create({ email, otp: otpCode, purpose: "forgot", expiresAt });
    await Notification.create({ userId: user._id, title: "Forgot Password OTP", message: `OTP: ${otpCode}` });
    // optionally send email using nodemailer too
    res.json({ ok: true });
}
