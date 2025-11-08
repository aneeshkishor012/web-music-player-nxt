"use client";
import React, { useEffect, useState } from "react";
import { X, Music, Download, CheckSquare, Square } from "lucide-react";
import { DRAWER_WIDTH_PX } from "../config/playerConfig";
import { usePlayer } from "../context/PlayerContext";

interface PlaylistDrawerProps {
    open: boolean;
    sourceType: "playlist" | "album" | "artist" | null;
    sourceId?: string | number;
    title?: string;
    onClose: () => void;
}

interface Song {
    id: string;
    title: string;
    artist: string;
    duration: string;
    url: string;
    thumbnail: string;
}

export default function PlaylistDrawer({
    open,
    sourceType,
    sourceId,
    title,
    onClose,
}: PlaylistDrawerProps) {
    const [songs, setSongs] = useState<Song[]>([]);
    const [loading, setLoading] = useState(false);
    const [selectedSongs, setSelectedSongs] = useState<Set<string>>(new Set());
    const [selectAll, setSelectAll] = useState(false);
    const player = usePlayer();

    const API_BASE = "http://localhost:3000/api";

    // 🧩 Normalize songs
    const normalizeSongs = (rawSongs: any[]): Song[] => {
        if (!rawSongs) return [];
        return rawSongs.map((song: any) => ({
            id: song.id,
            title: song.name || song.title,
            artist:
                song.artists?.primary?.[0]?.name ||
                song.artists?.all?.[0]?.name ||
                "Unknown Artist",
            duration: song.duration ? `${(song.duration / 60).toFixed(2)} min` : "-",
            url: song.downloadUrl?.[4]?.url || song.url || "",
            thumbnail: song.image?.[2]?.url || song.image?.[0]?.url || "",
        }));
    };

    // 🔹 Fetch songs based on type
    useEffect(() => {
        if (!open || !sourceId || !sourceType) return;

        const fetchSongs = async () => {
            setLoading(true);
            try {
                let endpoint = "";
                if (sourceType === "playlist") endpoint = `${API_BASE}/playlists?id=${sourceId}`;
                if (sourceType === "artist") endpoint = `${API_BASE}/artists?id=${sourceId}`;
                if (sourceType === "album") endpoint = `${API_BASE}/albums?id=${sourceId}`;

                const res = await fetch(endpoint);
                const json = await res.json();

                let extractedSongs: any[] = [];
                if (sourceType === "playlist") extractedSongs = json.data?.songs ?? [];
                if (sourceType === "artist") extractedSongs = json.data?.topSongs ?? [];
                if (sourceType === "album") extractedSongs = json.data?.songs ?? [];

                setSongs(normalizeSongs(extractedSongs));
                setSelectedSongs(new Set());
                setSelectAll(false);
            } catch (err) {
                console.error("Error fetching songs:", err);
            } finally {
                setLoading(false);
            }
        };

        fetchSongs();
    }, [sourceType, sourceId, open]);

    // 🎵 Play a single song
    const handlePlay = (song: Song) => {
        player.playTrack({
            id: song.id,
            title: song.title,
            artist: song.artist,
            thumbnail: song.thumbnail,
            url: song.url,
            type: "song",
        });
    };

    // 💾 Download a single song
    const handleDownload = (song: Song) => {
        if (!song.url) return alert("Download URL not available!");
        const link = document.createElement("a");
        link.href = song.url;
        link.download = `${song.title}.mp3`;
        link.click();
    };

    // ✅ Toggle single selection
    const toggleSelectSong = (id: string) => {
        setSelectedSongs((prev) => {
            const newSet = new Set(prev);
            newSet.has(id) ? newSet.delete(id) : newSet.add(id);
            setSelectAll(newSet.size === songs.length);
            return newSet;
        });
    };

    // ✅ Toggle select all
    const toggleSelectAll = () => {
        if (selectAll) {
            setSelectedSongs(new Set());
            setSelectAll(false);
        } else {
            setSelectedSongs(new Set(songs.map((s) => s.id)));
            setSelectAll(true);
        }
    };

    // 💾 Download selected songs
    const handleDownloadSelected = async () => {
        if (selectedSongs.size === 0) {
            alert("Please select songs to download.");
            return;
        }

        const selected = songs.filter((s) => selectedSongs.has(s.id));
        for (const song of selected) {
            if (!song.url) continue;
            const link = document.createElement("a");
            link.href = song.url;
            link.download = `${song.title}.mp3`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            await new Promise((res) => setTimeout(res, 500)); // small delay between downloads
        }
    };

    return (
        <div
            className={`fixed top-0 right-0 h-full bg-[#121212] text-white shadow-lg transition-transform duration-500 overflow-y-auto ${open ? "translate-x-0" : "translate-x-full"
                }`}
            style={{ width: DRAWER_WIDTH_PX }}
        >
            {/* Header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-white/10">
                <h2 className="text-lg font-semibold truncate">{title || "Details"}</h2>
                <button onClick={onClose}>
                    <X className="w-6 h-6 text-gray-300 hover:text-white" />
                </button>
            </div>

            {/* Bulk Controls */}
            {songs.length > 0 && (
                <div className="flex items-center justify-between px-4 py-2 border-b border-white/10 text-sm">
                    <button
                        onClick={toggleSelectAll}
                        className="flex items-center gap-2 text-gray-300 hover:text-white"
                    >
                        {selectAll ? (
                            <CheckSquare className="w-4 h-4 text-green-400" />
                        ) : (
                            <Square className="w-4 h-4" />
                        )}
                        {selectAll ? "Deselect All" : "Select All"}
                    </button>

                    {selectedSongs.size > 0 && (
                        <button
                            onClick={handleDownloadSelected}
                            className="flex items-center gap-2 text-blue-400 hover:text-blue-300"
                        >
                            <Download className="w-4 h-4" />
                            Download Selected ({selectedSongs.size})
                        </button>
                    )}
                </div>
            )}

            {/* Loading */}
            {loading ? (
                <div className="p-6 text-gray-400">Loading songs...</div>
            ) : songs.length === 0 ? (
                <div className="p-6 text-gray-400">No songs found</div>
            ) : (
                <div className="p-4 flex flex-col gap-2 overflow-y-auto max-h-[calc(100vh-140px)] pr-2">
                    {songs.map((song) => {
                        const isSelected = selectedSongs.has(song.id);
                        return (
                            <div
                                key={song.id}
                                className={`flex items-center justify-between p-2 rounded hover:bg-white/10 cursor-pointer group ${isSelected ? "bg-white/5" : ""
                                    }`}
                            >
                                {/* Left side */}
                                <div className="flex items-center gap-3" onClick={() => handlePlay(song)}>
                                    <img
                                        src={song.thumbnail}
                                        alt={song.title}
                                        className="w-12 h-12 rounded-md object-cover"
                                    />
                                    <div>
                                        <div className="text-sm font-semibold">{song.title}</div>
                                        <div className="text-xs text-gray-400">{song.artist}</div>
                                    </div>
                                </div>

                                {/* Right side actions */}
                                <div className="flex items-center gap-3">
                                    <button onClick={() => toggleSelectSong(song.id)}>
                                        {isSelected ? (
                                            <CheckSquare className="w-5 h-5 text-green-400" />
                                        ) : (
                                            <Square className="w-5 h-5 text-gray-400" />
                                        )}
                                    </button>
                                    <Download
                                        className="w-5 h-5 text-blue-400 hover:scale-110 transition"
                                        onClick={() => handleDownload(song)}
                                    />
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}
        </div>
    );
}
