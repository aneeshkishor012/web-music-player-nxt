import { NextResponse } from "next/server";
import { connectDB } from "@/app/models/db";
import UserLists from "@/app/models/UserLists";
import bcrypt from "bcryptjs";

export async function GET() {
    try {
        await connectDB();

        // Check if already seeded
        const existing = await UserLists.find({});
        if (existing.length > 0) {
            console.log("⚠️ UserLists already seeded, count:", existing.length);
            return NextResponse.json({
                message: "UserLists already exist",
                count: existing.length,
            });
        }

        // Default seed users
        const defaultUsers = [
            {
                name: "Aneesh Kishor",
                email: "aneesh@example.com",
                password: "123456",
                language: "Malayalam",
                favoriteArtist: "A. R. Rahman",
            },
            {
                name: "Emma Watson",
                email: "emma@example.com",
                password: "music123",
                language: "English",
                favoriteArtist: "Taylor Swift",
            },
            {
                name: "John Doe",
                email: "john@example.com",
                password: "password",
                language: "Hindi",
                favoriteArtist: "Arijit Singh",
            },
        ];

        // Hash passwords before insert
        const usersToInsert = await Promise.all(
            defaultUsers.map(async (user) => ({
                ...user,
                passwordHash: await bcrypt.hash(user.password, 10),
            }))
        );

        await UserLists.insertMany(usersToInsert);
        console.log("✅ Default users inserted successfully!");

        return NextResponse.json({
            success: true,
            message: "Default users added to UserLists successfully!",
            inserted: usersToInsert.length,
        });
    } catch (err: any) {
        console.error("❌ Error seeding users:", err);
        return NextResponse.json({ error: err.message }, { status: 500 });
    }
}
