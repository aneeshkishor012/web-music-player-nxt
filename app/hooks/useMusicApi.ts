"use client";
import { useEffect, useState, useRef } from "react";

const API_BASE =
    process.env.NEXT_PUBLIC_MUSIC_API_BASE || "http://127.0.0.1:3000/api";

async function fetchFromSaavn(endpoint: string, params: Record<string, any> = {}) {
    console.log("params :: ", params);
    
    const query = new URLSearchParams(params).toString();
    const url = `${API_BASE}/${endpoint}${query ? `?${query}` : ""}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`API Error: ${res.statusText}`);
    const json = await res.json();
    return json.data || json;
}

/* Normalizers */
function normalizeSong(song: any) {
    return {
        id: song.id,
        title: song.title || song.name,
        artist:
            song.artists?.primary?.[0]?.name ||
            song.more_info?.primary_artists ||
            "Unknown",
        description: song.label || song.copyright || "",
        thumbnail: song.image?.[2]?.url || song.image || "",
        url: song.downloadUrl?.[4]?.url || song.perma_url || "",
        duration: song.duration ? (song.duration / 60).toFixed(2) : "",
        type: "song" as const,
    };
}
function normalizeArtist(artist: any) {
    return {
        id: artist.id,
        title: artist.name || artist.title,
        description: artist.role || "Artist",
        thumbnail: artist.image?.[2]?.url || artist.image || "",
        type: "artist" as const,
    };
}
function normalizeAlbum(album: any) {
    return {
        id: album.id,
        title: album.name || album.title,
        artist: album.artists?.primary?.[0]?.name || "Unknown",
        description: album.year || "",
        thumbnail: album.image?.[2]?.url || album.image || "",
        type: "album" as const,
    };
}
function normalizePlaylist(pl: any) {
    return {
        id: pl.id,
        title: pl.name || pl.title,
        description: `${pl.songCount || 0} Songs`,
        thumbnail: pl.image?.[2]?.url || pl.image || "",
        type: "playlist" as const,
    };
}
const normalizers: Record<string, (x: any) => any> = {
    songs: normalizeSong,
    artists: normalizeArtist,
    albums: normalizeAlbum,
    playlists: normalizePlaylist,
};

function cacheKey(endpoint: string, query: string) {
    return `music-${endpoint}-${encodeURIComponent(query.toLowerCase())}`;
}

/**
 * Paginated, cached hook for any endpoint.
 * - page starts at 1
 * - limit configurable (default 15)
 */
export function usePaginatedSaavn(endpoint: string, query: string) {
    const [page, setPage] = useState(1);
    const [items, setItems] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [hasMore, setHasMore] = useState(true);
    const [error, setError] = useState<any>(null);
    const limit = 15;

    // track latest query/page inside refs to avoid stale closures in callbacks
    const queryRef = useRef(query);
    const canceledRef = useRef(false);

    useEffect(() => {
        queryRef.current = query;
    }, [query]);

    // Restore cache when query or endpoint changes
    useEffect(() => {
        const key = cacheKey(endpoint, query);
        const cached = sessionStorage.getItem(key);
        if (cached) {
            try {
                const parsed = JSON.parse(cached);
                setItems(parsed.items || []);
                setPage(parsed.page || 1);
                setHasMore(parsed.hasMore ?? true);
            } catch {
                sessionStorage.removeItem(key);
                setItems([]);
                setPage(1);
                setHasMore(true);
            }
        } else {
            setItems([]);
            setPage(1);
            setHasMore(true);
        }
        // reset error on new query
        setError(null);
    }, [endpoint, query]);

    // Fetch the current page (safe functional updates)
    useEffect(() => {
        // don't fetch if no query
        if (!query) return;

        let canceled = false;
        canceledRef.current = false;

        const fetchPage = async () => {
            setLoading(true);
            setError(null);
            try {
                const res = await fetchFromSaavn(`search/${endpoint}`, {
                    query,
                    page,
                    limit,
                });

                // normalized results — handle various shapes safely
                const results = res?.results || res?.data?.results || res?.songs || res?.topSongs || [];
                const normalized = (results || []).map(normalizers[endpoint] ?? ((x: any) => x));

                // use functional update to avoid stale items
                setItems((prev) => {
                    const next = page === 1 ? normalized : [...prev, ...normalized];
                    // cache
                    try {
                        sessionStorage.setItem(cacheKey(endpoint, query), JSON.stringify({
                            items: next,
                            page,
                            hasMore: (results?.length ?? 0) === limit
                        }));
                    } catch (e) {
                        // ignore storage errors
                    }
                    return next;
                });

                setHasMore((results?.length ?? 0) === limit);
            } catch (err) {
                if (!canceled) setError(err);
            } finally {
                if (!canceled) setLoading(false);
            }
        };

        fetchPage();
        return () => {
            canceled = true;
            canceledRef.current = true;
        };
    }, [endpoint, query, page]); // intentionally NOT including items

    // safe loadMore that avoids incrementing while loading or no more pages
    const loadMore = () => {
        if (loading || !hasMore) return;
        setPage((p) => p + 1);
    };

    return { items, loading, error, hasMore, loadMore };
}

/* convenience exports */
export const useSongsSearch = (q: string) => usePaginatedSaavn("songs", q);
export const useArtistsSearch = (q: string) => usePaginatedSaavn("artists", q);
export const useAlbumsSearch = (q: string) => usePaginatedSaavn("albums", q);
export const usePlaylistsSearch = (q: string) => usePaginatedSaavn("playlists", q);
