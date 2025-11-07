"use client";
import React, { useState } from "react";
import axios from "axios";

export default function SettingsPage() {
  const [msg, setMsg] = useState("");

  const handleSeedUsers = async () => {
    try {
      const res = await axios.get("/users");
      setMsg(res.data.message);
    } catch (err: any) {
      setMsg(err.response?.data?.error || "Error seeding users");
    }
  };
  const [audioQuality, setAudioQuality] = useState("320");
  const [videoQuality, setVideoQuality] = useState("720");
  const [showVideo, setShowVideo] = useState(false);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-700 to-purple-800 text-white p-8">
      <h2 className="text-3xl font-bold mb-6">⚙️ User Settings</h2>

      <button
        onClick={handleSeedUsers}
        className="bg-green-600 px-5 py-3 rounded-md hover:bg-green-700 transition"
      >
        Seed Default Users to MongoDB
      </button>

      {msg && <p className="mt-4 text-sm text-white">{msg}</p>}
      <div className="flex flex-col gap-4 max-w-md">
        <label>
          Audio Quality:
          <select
            className="block w-full mt-2 p-2 rounded bg-white/10"
            value={audioQuality}
            onChange={(e) => setAudioQuality(e.target.value)}
          >
            <option value="128">128 kbps</option>
            <option value="320">320 kbps</option>
          </select>
        </label>

        <label>
          Video Quality:
          <select
            className="block w-full mt-2 p-2 rounded bg-white/10"
            value={videoQuality}
            onChange={(e) => setVideoQuality(e.target.value)}
          >
            <option value="480">480p</option>
            <option value="720">720p</option>
            <option value="1080">1080p</option>
          </select>
        </label>

        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={showVideo}
            onChange={(e) => setShowVideo(e.target.checked)}
          />
          Show Video
        </label>

        <button className="mt-4 bg-white/20 p-3 rounded hover:bg-white/30 transition">
          Save Changes
        </button>
      </div>
    </div>
  );
}
