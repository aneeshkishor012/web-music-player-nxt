"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { X, Download } from "lucide-react";
import { usePlayer, TrackItem } from "../context/PlayerContext";

export default function QueueList({ onClose }: { onClose: () => void }) {
    const player = usePlayer();
    const listRef = useRef<HTMLDivElement | null>(null);
    const [selected, setSelected] = useState<Record<string, boolean>>({});

    useEffect(() => {
        // auto scroll to current song
        const node = listRef.current;
        if (!node) return;
        const selector = `[data-queue-index="${player.currentIndex}"]`;
        const el = node.querySelector(selector);
        if (el) {
            // smooth scroll
            (el as HTMLElement).scrollIntoView({ behavior: "smooth", block: "center" });
        }
    }, [player.currentIndex]);

    const toggle = (id: string | number) => {
        setSelected((s) => ({ ...s, [String(id)]: !s[String(id)] }));
    };

    const selectAll = () => {
        const map: Record<string, boolean> = {};
        player.queue.forEach((t) => (map[String(t.id)] = true));
        setSelected(map);
    };

    const clearAll = () => setSelected({});

    // download helpers
    async function saveBlobAsFile(blob: Blob, defaultName: string) {
        // prefer File System Access API
        // fallback to anchor download
        const fileName = defaultName.replace(/[\/\\?%*:|"<>]/g, "_") + ".mp3";
        // try showSaveFilePicker
        // @ts-ignore
        if (window.showSaveFilePicker) {
            try {
                // @ts-ignore
                const handle = await window.showSaveFilePicker({
                    suggestedName: fileName,
                    types: [
                        { description: "Audio", accept: { "audio/*": [".mp3", ".m4a", ".wav"] } },
                    ],
                });
                const writable = await handle.createWritable();
                await writable.write(blob);
                await writable.close();
                return true;
            } catch (err) {
                console.warn("Save canceled or failed", err);
            }
        }
        // fallback
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(url);
        return true;
    }

    async function downloadSelected() {
        const ids = Object.keys(selected).filter((k) => selected[k]);
        if (!ids.length) return alert("Select songs to download");

        // sequential download
        for (const id of ids) {
            const track = player.queue.find((t) => String(t.id) === id);
            if (!track || !track.url) continue;
            try {
                const res = await fetch(track.url);
                const blob = await res.blob();
                await saveBlobAsFile(blob, `${track.title} - ${track.artist || ""}`);
            } catch (err) {
                console.error("Download failed for", track, err);
            }
        }
    }

    return (
        <div className="fixed inset-0 z-60 flex items-end justify-center">
            <div className="absolute inset-0 bg-black/50" onClick={onClose} />
            <div className="relative w-full max-w-2xl bg-white/6 backdrop-blur p-4 rounded-t-xl text-white">
                <div className="flex items-center justify-between mb-3">
                    <div className="font-semibold">Now Playing — Queue</div>
                    <div className="flex items-center gap-2">
                        <button onClick={selectAll} className="px-2 py-1 bg-white/10 rounded">Select All</button>
                        <button onClick={clearAll} className="px-2 py-1 bg-white/10 rounded">Clear</button>
                        <button onClick={downloadSelected} className="px-2 py-1 bg-purple-600 rounded flex items-center gap-2"><Download /> Download</button>
                        <button onClick={onClose} className="p-2"><X /></button>
                    </div>
                </div>

                <div ref={listRef} className="max-h-80 overflow-auto">
                    {player.queue.map((t, idx) => (
                        <div key={`${t.type}-${t.id}`} data-queue-index={idx} className={`flex items-center gap-3 p-2 rounded ${player.currentIndex === idx ? "bg-white/10" : ""}`}>
                            <input type="checkbox" checked={!!selected[String(t.id)]} onChange={() => toggle(t.id)} />
                            <div className="flex-1">
                                <div className="font-semibold">{t.title}</div>
                                <div className="text-sm text-gray-300">{t.artist}</div>
                            </div>
                            <div className="flex gap-2">
                                <button onClick={() => player.playAt(idx)} className="px-2 py-1 bg-white/10 rounded">Play</button>
                                <button onClick={() => {
                                    // download individual
                                    (async () => {
                                        try {
                                            const res = await fetch(t.url || "");
                                            const blob = await res.blob();
                                            await saveBlobAsFile(blob, `${t.title} - ${t.artist || ""}`);
                                        } catch (err) { console.error(err) }
                                    })();
                                }} className="px-2 py-1 bg-white/10 rounded">Download</button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
