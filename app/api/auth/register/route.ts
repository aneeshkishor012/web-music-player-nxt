import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { connectDB } from "@/app/models/db";
import UserLists from "@/app/models/UserLists";

export async function POST(req: Request) {
    try {
        await connectDB();
        const { name, email, password } = await req.json();

        if (!name || !email || !password) {
            return NextResponse.json(
                { error: "All fields are required." },
                { status: 400 }
            );
        }

        const existingUser = await UserLists.findOne({ email });
        if (existingUser) {
            return NextResponse.json(
                { error: "Email already registered." },
                { status: 409 }
            );
        }

        const salt = await bcrypt.genSalt(10);
        const passwordHash = await bcrypt.hash(password, salt);

        const newUser = new UserLists({ name, email, passwordHash });
        await newUser.save();

        return NextResponse.json({
            success: true,
            message: "User registered successfully",
        });
    } catch (err: any) {
        console.error("Register error:", err);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}
