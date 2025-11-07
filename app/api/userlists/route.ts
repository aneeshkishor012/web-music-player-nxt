import { NextResponse } from "next/server";
import { connectDB } from "@/app/models/db";
import UserLists from "@/app/models/UserLists";

export async function GET() {
    try {
        await connectDB();

        // Get all users from UserLists collection
        const users = await UserLists.find({}, { passwordHash: 0 }).lean();

        console.log("📋 Available UserLists:", users);

        if (users.length === 0) {
            return NextResponse.json({
                message: "⚠️ No users found in UserLists collection.",
            });
        }

        return NextResponse.json({
            message: "✅ Available users fetched successfully",
            count: users.length,
            users,
        });
    } catch (error: any) {
        console.error("❌ Error fetching UserLists:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
