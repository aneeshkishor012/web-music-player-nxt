"use client";
import React, { useState } from "react";
import Player from "./components/MusicPlayer";
import HeaderNav from "./components/HeaderNav";

export default function HomePage() {
  const [currentTrack, setCurrentTrack] = useState<any>(null);

  const demoTracks = [
    {
      id: 1,
      title: "Shape of You",
      artist: "Ed Sheeran",
      url: "https:\/\/web.saavncdn.com\/166\/72897efa3a079db5f123da6578a04997_96.mp4?Expires=1762434711&Signature=Blk3NBY6SxagjVngyrkLOSVIgup95mCnk~wj8JEVyWJAOOIfrg8P8NqbL-chf9-vPXa3mn-fcGOZ-QZGRk88MVYjQHaNoxrAPZtIx1QzWKPE6OV25LzhDs6tZWra5YdgWQe04BxX12ARzPxsZlLSzkBv90wZx8wVe1kQ5W8t4DR6xmgT1KLYT0gxZhoQZCc9FRTOMvfAuEpz3P3fb4wuMfuBfqsUAe06qhirYZytpj90STncUUxpowhq9ovI2HSAHehWYk-uvTAz22SVr3wYnZvYLd2d8aB68s2x7UOGpnAdDhXv8iIvSEwC3ws-nY707QTdLLEFlWy~9PbII0k61w__&Key-Pair-Id=APKAJB334VX63D3WJ5ZQ",
      thumbnail: "https://i.scdn.co/image/ab67616d0000b273f2a7a00e2bfe6a0ec9a13e83",
    },
    {
      id: 2,
      title: "Blinding Lights",
      artist: "The Weeknd",
      url: "https://samplelib.com/lib/preview/mp3/sample-6s.mp3",
      thumbnail: "https://i.scdn.co/image/ab67616d0000b273a4d8ad2c63e43f9efef4c31a",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-700 to-indigo-900 text-white">
      <HeaderNav />
      <div className="p-6 grid grid-cols-2 md:grid-cols-4 gap-6">
        {demoTracks.map((t) => (
          <div
            key={t.id}
            className="bg-white/10 rounded-xl p-3 cursor-pointer hover:bg-white/20 transition"
            onClick={() => setCurrentTrack(t)}
          >
            <img
              src={t.thumbnail}
              alt={t.title}
              className="rounded-lg mb-2 w-full h-32 object-cover"
            />
            <div className="font-semibold">{t.title}</div>
            <div className="text-sm text-gray-300">{t.artist}</div>
          </div>
        ))}
      </div>
      {currentTrack && <Player track={currentTrack} />}
    </div>
  );
}
