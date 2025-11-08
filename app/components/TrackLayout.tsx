"use client";
import React, { useEffect, useRef, useState } from "react";
import { Play, Pause, SkipBack, SkipForward, List } from "lucide-react";
import { usePlayer } from "../context/PlayerContext";
import QueueList from "./QueueList";

export default function TrackLayout() {
    const player = usePlayer();
    const [showQueue, setShowQueue] = useState(false);
    const progressRef = useRef<HTMLDivElement | null>(null);
    const [pos, setPos] = useState(0);
    const [duration, setDuration] = useState(0);

    useEffect(() => {
        // update progress
        const audio = (document.querySelector("audio") as HTMLAudioElement) || null;
        if (!audio) return;
        const onTime = () => {
            setPos(audio.currentTime || 0);
            setDuration(audio.duration || 0);
        };
        audio.addEventListener("timeupdate", onTime);
        audio.addEventListener("loadedmetadata", onTime);
        return () => {
            audio.removeEventListener("timeupdate", onTime);
            audio.removeEventListener("loadedmetadata", onTime);
        };
    }, [player]);

    const onToggle = () => player.togglePlay();
    const onNext = () => player.next();
    const onPrev = () => player.prev();

    return (
        <>
            <div className="fixed bottom-4 left-4 right-4 z-50 bg-white/6 backdrop-blur rounded-xl p-3 flex items-center gap-4">
                <div className="flex items-center gap-3">
                    <button onClick={onPrev} className="p-2 rounded hover:bg-white/10"><SkipBack /></button>
                    <button onClick={onToggle} className="p-2 rounded bg-white/10">
                        {player.isPlaying ? <Pause /> : <Play />}
                    </button>
                    <button onClick={onNext} className="p-2 rounded hover:bg-white/10"><SkipForward /></button>
                </div>

                <div className="flex-1">
                    <div className="text-sm font-semibold">{player.currentTrack?.title ?? "No track"}</div>
                    <div className="text-xs text-gray-300">{player.currentTrack?.artist}</div>
                    <div className="h-1 bg-white/10 rounded mt-2 relative" ref={progressRef}>
                        <div style={{ width: duration ? `${(pos / Math.max(1, duration)) * 100}%` : "0%" }} className="h-full bg-purple-500 rounded" />
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <button onClick={() => setShowQueue(true)} className="p-2 rounded hover:bg-white/10"><List /></button>
                </div>
            </div>

            {showQueue && <QueueList onClose={() => setShowQueue(false)} />}
        </>
    );
}
