"use client";
import React, { useState } from "react";
import HeaderNav from "./components/HeaderNav";
import TrackGrid from "./components/TrackGrid";
import Player from "./components/MusicPlayer";
import TrackLayout from "./components/TrackLayout";

export default function HomePage() {
  const [currentTrack, setCurrentTrack] = useState<any>(null);

  const demoTracks = [
    {
      id: 1,
      title: "Shape of You",
      artist: "Ed Sheeran",
      url: "https://web.saavncdn.com/166/72897efa3a079db5f123da6578a04997_96.mp4",
      thumbnail:
        "https://i.scdn.co/image/ab67616d0000b273f2a7a00e2bfe6a0ec9a13e83",
    },
    {
      id: 2,
      title: "Blinding Lights",
      artist: "The Weeknd",
      url: "https://samplelib.com/lib/preview/mp3/sample-6s.mp3",
      thumbnail:
        "https://i.scdn.co/image/ab67616d0000b273a4d8ad2c63e43f9efef4c31a",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-700 to-indigo-900 text-white">
      <HeaderNav />
      <TrackGrid tracks={demoTracks} onSelectTrack={setCurrentTrack} />
      {/* {currentTrack && <Player track={currentTrack} />} */}
      {currentTrack && <TrackLayout track={currentTrack} />}

    </div>
  );
}
