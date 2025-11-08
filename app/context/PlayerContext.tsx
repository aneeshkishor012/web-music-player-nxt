"use client";
import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";

export type TrackItem = {
    id: string | number;
    title: string;
    artist?: string;
    url?: string; // audio URL
    thumbnail?: string;
    duration?: number | string;
    type?: "song" | "playlist" | "artist" | "album";
};

type PlayerContextType = {
    queue: TrackItem[];
    currentIndex: number;
    currentTrack?: TrackItem;
    isPlaying: boolean;
    setQueue: (q: TrackItem[], startIndex?: number, autoplay?: boolean) => void;
    playAt: (index: number) => void;
    playTrack: (t: TrackItem) => void;
    play: () => void;
    pause: () => void;
    next: () => void;
    prev: () => void;
    togglePlay: () => void;
    addToQueue: (t: TrackItem) => void;
    clearQueue: () => void;
    seekTo: (seconds: number) => void;
};

const PlayerContext = createContext<PlayerContextType | null>(null);

export function usePlayer() {
    const ctx = useContext(PlayerContext);
    if (!ctx) throw new Error("usePlayer must be used within PlayerProvider");
    return ctx;
}

export function PlayerProvider({ children }: { children: React.ReactNode }) {
    const audioRef = useRef<HTMLAudioElement | null>(null);
    const [queue, setQueueState] = useState<TrackItem[]>([]);
    const [currentIndex, setCurrentIndex] = useState<number>(-1);
    const [isPlaying, setIsPlaying] = useState(false);
    const [loadedSrc, setLoadedSrc] = useState<string | undefined>(undefined);

    // instantiate audio element once
    useEffect(() => {
        const a = new Audio();
        a.preload = "auto";
        audioRef.current = a;

        const onEnded = () => {
            // autoplay next
            setTimeout(() => next(), 50);
        };

        a.addEventListener("ended", onEnded);
        return () => {
            a.removeEventListener("ended", onEnded);
            a.pause();
            audioRef.current = null;
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const currentTrack = queue[currentIndex];

    // load when currentIndex or currentTrack changes
    useEffect(() => {
        const audio = audioRef.current;
        if (!audio) return;
        if (!currentTrack?.url) {
            // nothing to play
            audio.pause();
            setIsPlaying(false);
            return;
        }

        // Stop current audio if source differs
        if (loadedSrc !== currentTrack.url) {
            audio.pause();
            audio.src = currentTrack.url;
            audio.load();
            setLoadedSrc(currentTrack.url);
        }

        // autoplay if previously playing or start-of-queue requested
        if (isPlaying) {
            audio.play().catch((e) => {
                console.warn("Audio play failed:", e);
                setIsPlaying(false);
            });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [currentIndex, currentTrack?.url]);

    // control functions
    const play = useCallback(async () => {
        const audio = audioRef.current;
        if (!audio) return;
        try {
            await audio.play();
            setIsPlaying(true);
        } catch (e) {
            console.warn("Play failed", e);
            setIsPlaying(false);
        }
    }, []);

    const pause = useCallback(() => {
        const audio = audioRef.current;
        if (!audio) return;
        audio.pause();
        setIsPlaying(false);
    }, []);

    const togglePlay = useCallback(() => {
        if (isPlaying) pause();
        else play();
    }, [isPlaying, pause, play]);

    const playAt = useCallback((index: number) => {
        if (index < 0 || index >= queue.length) return;
        setCurrentIndex(index);
        // ensure we autoplay after setting index
        setTimeout(() => {
            setIsPlaying(true);
            play();
        }, 10);
    }, [queue, play]);

    const playTrack = useCallback((t: TrackItem) => {
        // if track exists in queue, play it, else prepend and play
        const idx = queue.findIndex((q) => `${q.id}` === `${t.id}` && q.type === t.type);
        if (idx >= 0) {
            playAt(idx);
            return;
        }
        // add to front and play
        setQueueState((prev) => [t, ...prev]);
        setCurrentIndex(0);
        setTimeout(() => {
            setIsPlaying(true);
            play();
        }, 10);
    }, [queue, playAt, play]);

    const addToQueue = useCallback((t: TrackItem) => {
        setQueueState((prev) => [...prev, t]);
    }, []);

    const setQueue = useCallback((q: TrackItem[], startIndex = 0, autoplay = true) => {
        setQueueState(q);
        setCurrentIndex(startIndex);
        if (autoplay) {
            setTimeout(() => {
                setIsPlaying(true);
                play();
            }, 10);
        } else {
            setIsPlaying(false);
            const audio = audioRef.current;
            if (audio) audio.pause();
        }
    }, [play]);

    const clearQueue = useCallback(() => {
        setQueueState([]);
        setCurrentIndex(-1);
        setIsPlaying(false);
        const audio = audioRef.current;
        if (audio) {
            audio.pause();
            audio.src = "";
            setLoadedSrc(undefined);
        }
    }, []);

    const next = useCallback(() => {
        setCurrentIndex((c) => {
            const nextIdx = c + 1;
            if (nextIdx >= queue.length) {
                // end reached, stop
                setIsPlaying(false);
                return c;
            }
            // move to next
            return nextIdx;
        });
        setTimeout(() => {
            setIsPlaying(true);
            play();
        }, 10);
    }, [queue.length, play]);

    const prev = useCallback(() => {
        setCurrentIndex((c) => {
            const prevIdx = Math.max(0, c - 1);
            return prevIdx;
        });
        setTimeout(() => {
            setIsPlaying(true);
            play();
        }, 10);
    }, [play]);

    const seekTo = useCallback((seconds: number) => {
        const audio = audioRef.current;
        if (!audio) return;
        audio.currentTime = seconds;
    }, []);

    const ctxValue = {
        queue,
        currentIndex,
        currentTrack,
        isPlaying,
        setQueue,
        playAt,
        playTrack,
        play,
        pause,
        next,
        prev,
        togglePlay,
        addToQueue,
        clearQueue,
        seekTo,
    };

    return <PlayerContext.Provider value={ctxValue}>{children}</PlayerContext.Provider>;
}
