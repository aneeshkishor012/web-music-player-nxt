"use client";
import React from "react";
import NotificationPanel from "./NotificationPanel";
import ThemeSwitcher from "./ThemeSwitcher";

export default function HeaderNav() {
    return (
        <header className="flex justify-between items-center px-6 py-4 bg-black/40 backdrop-blur-md text-white">
            <h1 className="text-xl font-bold">🎧 Web Music Player</h1>
            <div className="flex items-center gap-4">
                <ThemeSwitcher />
                <NotificationPanel />
            </div>
        </header>
    );
}
