import { NextResponse } from "next/server";
import { connectDB } from "@/app/models/db";
import UserLists from "@/app/models/UserLists";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export async function POST(req: Request) {
    try {        
        await connectDB();

        const { email, password } = await req.json();
        console.log("email, password ::", email, password);
        
        const user = await UserLists.findOne({ email });
        
        if (!user) {
            return NextResponse.json({ error: "User not found" }, { status: 404 });
        }

        const isValid = await bcrypt.compare(password, user.passwordHash);
        if (!isValid) {
            return NextResponse.json({ error: "Invalid password" }, { status: 401 });
        }

        const token = jwt.sign(
            { id: user._id, email: user.email },
            process.env.JWT_SECRET || "secret",
            { expiresIn: "7d" }
        );

        return NextResponse.json({
            success: true,
            message: "Login successful",
            token,
        });
    } catch (err: any) {
        console.error("Login error:", err);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}


// export async function POST(req: Request) {
//     return NextResponse.json({ message: "✅ Login route working" });
// }
