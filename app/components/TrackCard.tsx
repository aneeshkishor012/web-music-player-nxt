import React from "react";

interface TrackCardProps {
    track: {
        title: string;
        artist: string;
        thumbnail: string;
    };
    onClick: () => void;
}

export default function TrackCard({ track, onClick }: TrackCardProps) {
    return (
        <div
            className="bg-white/10 rounded-xl p-3 cursor-pointer hover:bg-white/20 transition"
            onClick={onClick}
        >
            <img
                src={track.thumbnail}
                alt={track.title}
                className="rounded-lg mb-2 w-full h-32 object-cover"
            />
            <div className="font-semibold">{track.title}</div>
            <div className="text-sm text-gray-300">{track.artist}</div>
        </div>
    );
}
