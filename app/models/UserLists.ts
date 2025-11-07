import mongoose from "mongoose";

const UserListsSchema = new mongoose.Schema(
    {
        name: { type: String, required: true },
        email: { type: String, required: true },
        passwordHash: { type: String, required: true },
        language: { type: String, default: "English" },
        favoriteArtist: { type: String, default: "Unknown" },
    },
    { timestamps: true }
);

// Log when the model is being compiled
console.log("🧩 Defining Mongoose model: UserLists");

// Check existing models to avoid re-compilation errors
if (mongoose.models.UserLists) {
    console.log("⚙️ Using existing UserLists model");
} else {
    console.log("✨ Creating new UserLists model");
}

// Define or reuse the model
const UserLists =
    mongoose.models.UserLists || mongoose.model("UserLists", UserListsSchema);

// Log model name and collection for confirmation
console.log("✅ UserLists model loaded:", UserLists.modelName);
console.log("📦 Collection name:", UserLists.collection.collectionName);

export default UserLists;
