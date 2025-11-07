use client;
import React, { useRef, useState } from "react";
export default function Player({ track }) {
    const audioRef = useRef();
    const [playing, setPlaying] = useState(false);
    return (
        <div className="player fixed bottom-0 left-0 right-0 bg-surface p-2 flex items-center">
            <img src={track?.thumbnail} alt="" className="w-12 h-12" />
            <div className="flex-1 px-2">
                <div>{track?.title}</div>
                <div className="text-xs">{track?.artist}</div>
            </div>
            <button onClick={() => {
                if (playing) { audioRef.current.pause(); setPlaying(false) }
                else { audioRef.current.play(); setPlaying(true) }
            }}>{playing ? "Pause" : "Play"}</button>
            <audio ref={audioRef} src={track?.streamUrl} />
        </div>
    );
}
