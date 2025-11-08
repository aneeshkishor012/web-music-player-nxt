"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import TrackCard from "./TrackCard";
import { Search } from "lucide-react";
import {
    useSongsSearch,
    useArtistsSearch,
    useAlbumsSearch,
    usePlaylistsSearch,
} from "../hooks/useMusicApi";
import PlaylistDrawer from "./PlaylistDrawer";
import { usePlayer } from "../context/PlayerContext";
import { DRAWER_WIDTH_PX } from "../config/playerConfig";

/* -------------------------
   🔁 Types
-------------------------- */
interface Track {
    id: string | number;
    title: string;
    artist?: string;
    url?: string;
    thumbnail?: string;
    type: "song" | "playlist" | "artist" | "album";
}

/* -------------------------
   🧩 Debounce Helper
-------------------------- */
function useDebounce<T>(value: T, delay = 400): T {
    const [debounced, setDebounced] = useState(value);
    useEffect(() => {
        const id = setTimeout(() => setDebounced(value), delay);
        return () => clearTimeout(id);
    }, [value, delay]);
    return debounced;
}

/* -------------------------
   🎧 Main Component
-------------------------- */
export default function TrackGrid({ onSelectTrack }: { onSelectTrack?: (t: Track) => void }) {
    const [query, setQuery] = useState("");
    const debouncedQuery = useDebounce(query, 400);
    const [activeFilter, setActiveFilter] = useState<"all" | "song" | "playlist" | "artist" | "album">("all");

    const [drawerOpen, setDrawerOpen] = useState(false);
    const [drawerSource, setDrawerSource] = useState<{ type: "playlist" | "album" | "artist" | null; id?: string | number; title?: string }>({ type: null });

    const player = usePlayer();

    /* -------------------------
       🎵 Always call all hooks (never conditionally)
    -------------------------- */
    const songsHook = useSongsSearch(debouncedQuery);
    const playlistsHook = usePlaylistsSearch(debouncedQuery);
    const artistsHook = useArtistsSearch(debouncedQuery);
    const albumsHook = useAlbumsSearch(debouncedQuery);

    /* -------------------------
       🔍 Combine results based on filter
    -------------------------- */
    const allTracks: Track[] = useMemo(() => {
        const songs =
            activeFilter === "all" || activeFilter === "song"
                ? (songsHook.items || []).map((i: any) => ({ ...i, type: "song" }))
                : [];
        const playlists =
            activeFilter === "all" || activeFilter === "playlist"
                ? (playlistsHook.items || []).map((i: any) => ({ ...i, type: "playlist" }))
                : [];
        const artists =
            activeFilter === "all" || activeFilter === "artist"
                ? (artistsHook.items || []).map((i: any) => ({ ...i, type: "artist" }))
                : [];
        const albums =
            activeFilter === "all" || activeFilter === "album"
                ? (albumsHook.items || []).map((i: any) => ({ ...i, type: "album" }))
                : [];
        return [...songs, ...playlists, ...artists, ...albums];
    }, [
        activeFilter,
        songsHook.items,
        playlistsHook.items,
        artistsHook.items,
        albumsHook.items,
    ]);

    /* -------------------------
       ⏳ Loading State
    -------------------------- */
    const isLoading =
        songsHook.loading ||
        playlistsHook.loading ||
        artistsHook.loading ||
        albumsHook.loading;

    /* -------------------------
       📜 Infinite Scroll Observer
    -------------------------- */
    const loaderRef = useRef<HTMLDivElement | null>(null);
    useEffect(() => {
        const node = loaderRef.current;
        if (!node) return;
        const observer = new IntersectionObserver((entries) => {
            if (!entries[0].isIntersecting) return;
            if (songsHook.hasMore && !songsHook.loading) songsHook.loadMore();
            if (playlistsHook.hasMore && !playlistsHook.loading) playlistsHook.loadMore();
            if (artistsHook.hasMore && !artistsHook.loading) artistsHook.loadMore();
            if (albumsHook.hasMore && !albumsHook.loading) albumsHook.loadMore();
        }, { threshold: 0.8 });
        observer.observe(node);
        return () => observer.disconnect();
    }, [songsHook, playlistsHook, artistsHook, albumsHook]);

    /* -------------------------
       🎯 Handle Clicks
    -------------------------- */
    function handleClickItem(item: Track) {
        if (item.type === "song") {
            player.playTrack({
                id: item.id,
                title: item.title,
                artist: item.artist,
                url: item.url,
                thumbnail: item.thumbnail,
                type: "song",
            });
            onSelectTrack?.(item);
            return;
        }
        setDrawerSource({ type: item.type, id: item.id, title: item.title });
        setDrawerOpen(true);
    }

    const getUniqueKey = (t: Track, idx: number) => `${t.type}-${t.id ?? "unknown"}-${idx}`;

    /* -------------------------
       🖼️ Render
    -------------------------- */
    return (
        <>
            <div
                className="p-6 transition-all duration-500"
                style={{ marginRight: drawerOpen ? DRAWER_WIDTH_PX : 0 }}
            >
                {/* 🔍 Search + Filter Bar */}
                <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-6">
                    <div className="flex items-center bg-white/10 rounded-lg px-3 py-2 w-full md:w-1/2">
                        <Search className="w-5 h-5 text-gray-300 mr-2" />
                        <input
                            type="text"
                            placeholder="Search songs, playlists, artists..."
                            value={query}
                            onChange={(e) => setQuery(e.target.value)}
                            className="bg-transparent w-full outline-none text-white placeholder-gray-300"
                        />
                    </div>

                    <div className="flex gap-2 flex-wrap justify-center">
                        {["all", "song", "playlist", "artist", "album"].map((type) => (
                            <button
                                key={type}
                                onClick={() => setActiveFilter(type as any)}
                                className={`px-3 py-1 rounded-full text-sm font-semibold transition ${activeFilter === type ? "bg-purple-600" : "bg-white/10 hover:bg-white/20"
                                    }`}
                            >
                                {type.charAt(0).toUpperCase() + type.slice(1)}
                            </button>
                        ))}
                    </div>
                </div>

                {/* 🎧 Grid */}
                {isLoading && allTracks.length === 0 ? (
                    <div className="text-center text-gray-400 mt-10">Loading music...</div>
                ) : allTracks.length === 0 ? (
                    <div className="text-center text-gray-400 mt-10">No results found</div>
                ) : (
                    <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6">
                        {allTracks.map((t, idx) => (
                            <div key={getUniqueKey(t, idx)} onClick={() => handleClickItem(t)}>
                                <TrackCard track={t as any} onClick={() => handleClickItem(t)} />
                            </div>
                        ))}
                    </div>
                )}

                <div
                    ref={loaderRef}
                    className="h-10 flex items-center justify-center text-gray-400 mt-6"
                >
                    {isLoading ? "Loading more..." : ""}
                </div>
            </div>

            {/* 🎵 Drawer */}
            <PlaylistDrawer
                open={drawerOpen}
                sourceType={drawerSource.type as any}
                sourceId={drawerSource.id}
                title={drawerSource.title}
                onClose={() => setDrawerOpen(false)}
            />
        </>
    );
}
