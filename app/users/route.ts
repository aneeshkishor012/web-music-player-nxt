import { NextResponse } from "next/server";
import { connectDB } from "@/app/models/db";
import UserLists from "@/app/models/UserLists";
import bcrypt from "bcryptjs";

export async function GET() {
  try {
    await connectDB();

    const existing = await UserLists.find({});
    if (existing.length > 0) {
      console.log("⚠️ UserLists already exists in MongoDB.");
      return NextResponse.json({
        message: "UserLists already exist in MongoDB",
        count: existing.length,
      });
    }

    const defaultUsers = [
      {
        name: "Aneesh Kishor",
        email: "aneeshkishor@gmail.com",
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

    const hashedUsers = await Promise.all(
      defaultUsers.map(async (u) => ({
        ...u,
        passwordHash: await bcrypt.hash(u.password, 10),
      }))
    );

    await UserLists.insertMany(hashedUsers);
    console.log("✅ Default UserLists inserted successfully!");

    return NextResponse.json({
      success: true,
      message: "Default users added to UserLists successfully!",
      inserted: hashedUsers.length,
    });
  } catch (err: any) {
    console.error("❌ Error seeding UserLists:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
