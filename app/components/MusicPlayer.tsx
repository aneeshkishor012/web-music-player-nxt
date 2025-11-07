"use client";
import React, { useRef, useState } from "react";
import { Play, Pause } from "lucide-react";

export default function MusicPlayer({ track }: any) {
    const audioRef = useRef<HTMLAudioElement>(null);
    const [playing, setPlaying] = useState(false);

    const togglePlay = () => {
        if (!audioRef.current) return;
        if (playing) {
            audioRef.current.pause();
            setPlaying(false);
        } else {
            audioRef.current.play();
            setPlaying(true);
        }
    };

    return (
        <div className="fixed bottom-0 left-0 right-0 bg-black/60 backdrop-blur-md text-white flex items-center p-3">
            <img
                src={track.thumbnail}
                className="w-14 h-14 rounded-lg object-cover"
                alt={track.title}
            />
            <div className="flex-1 ml-3">
                <div className="font-semibold">{track.title}</div>
                <div className="text-sm text-gray-400">{track.artist}</div>
            </div>
            <button
                onClick={togglePlay}
                className="p-3 bg-white/20 rounded-full hover:bg-white/30"
            >
                {playing ? <Pause /> : <Play />}
            </button>
            <audio ref={audioRef} src={track.url} />
        </div>
    );
}
