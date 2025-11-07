// register: accepts name, email, password -> create OTP entry and send / show in notifications
import { connectDB } from "../../../models/db";
import User from "../../../models/User";
import OTP from "../../../models/OTP";
import Notification from "../../../models/Notification";
import bcrypt from "bcryptjs";
import nodemailer from "nodemailer";

export default async function handler(req, res) {
    await connectDB();
    if (req.method !== "POST") return res.status(405).end();
    const { name, email, password } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ error: "Email exists" });
    const hash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, passwordHash: hash });
    // create OTP (for email verify)
    const otpCode = Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = new Date(Date.now() + 1000 * 60 * 10);
    await OTP.create({ email, otp: otpCode, purpose: "register", expiresAt });
    // Option 1: send email (nodemailer)
    const transporter = nodemailer.createTransport({
        host: process.env.EMAIL_HOST, port: process.env.EMAIL_PORT,
        auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS }
    });
    try {
        await transporter.sendMail({
            from: process.env.EMAIL_USER,
            to: email,
            subject: "Your WebMusic registration OTP",
            text: `Your OTP is ${otpCode}`
        });
    } catch (e) {
        // If email send fails, still save notification so frontend can show the OTP in-app
    }
    await Notification.create({ userId: user._id, title: "Registration OTP", message: `OTP: ${otpCode}` });
    res.json({ ok: true, userId: user._id });
}
