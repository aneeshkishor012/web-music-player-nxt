"use client";

import React, { useState, useEffect } from "react";
import { Sun, Moon, Search, User, LogOut, Music } from "lucide-react";
import { useRouter } from "next/navigation";

export default function HeaderNav() {
    const router = useRouter();
    const [theme, setTheme] = useState<"light" | "dark">("dark");
    const [query, setQuery] = useState("");
    const [user, setUser] = useState<any>(null); // store logged-in user

    // On mount → load theme & user info from localStorage
    useEffect(() => {
        const storedTheme = localStorage.getItem("theme") as "light" | "dark";
        if (storedTheme) setTheme(storedTheme);

        const storedUser = localStorage.getItem("user");
        if (storedUser) setUser(JSON.parse(storedUser));
    }, []);

    // Toggle theme
    const toggleTheme = () => {
        const newTheme = theme === "light" ? "dark" : "light";
        setTheme(newTheme);
        document.documentElement.classList.toggle("dark", newTheme === "dark");
        localStorage.setItem("theme", newTheme);
    };

    // Search handler
    const handleSearch = (e: React.FormEvent) => {
        e.preventDefault();
        if (query.trim()) {
            console.log("Searching for:", query);
            // You can route or trigger filtering here
            // router.push(`/search?q=${query}`);
        }
    };

    // Auth handlers
    const handleLogin = () => router.push("/login");
    const handleRegister = () => router.push("/register");
    const handleLogout = () => {
        localStorage.removeItem("user");
        setUser(null);
    };

    return (
        <header className="flex flex-wrap items-center justify-between gap-4 p-4 bg-white/10 backdrop-blur-md border-b border-white/20">
            {/* 🎵 Logo Section */}
            <div
                onClick={() => router.push("/")}
                className="flex items-center gap-2 text-2xl font-bold cursor-pointer select-none"
            >
                <Music className="w-6 h-6 text-purple-400" />
                <span>Music WebApp</span>
            </div>

            {/* 🔍 Search Bar */}
            <form
                onSubmit={handleSearch}
                className="flex items-center bg-white/10 rounded-full px-3 py-1 flex-1 max-w-md"
            >
                <Search className="w-4 h-4 text-gray-300" />
                <input
                    type="text"
                    placeholder="Search songs, artists..."
                    className="bg-transparent outline-none text-white px-2 w-full"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                />
            </form>

            {/* 🌗 Theme + Auth Buttons */}
            <div className="flex items-center gap-3">
                {/* Theme Toggle */}
                <button
                    onClick={toggleTheme}
                    className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition"
                    title="Toggle Theme"
                >
                    {theme === "dark" ? (
                        <Sun className="w-5 h-5 text-yellow-400" />
                    ) : (
                        <Moon className="w-5 h-5 text-indigo-500" />
                    )}
                </button>

                {/* Auth Section */}
                {!user ? (
                    <>
                        <button
                            onClick={handleLogin}
                            className="px-3 py-1 rounded-lg bg-purple-600 hover:bg-purple-500 transition"
                        >
                            Login
                        </button>
                        <button
                            onClick={handleRegister}
                            className="px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-500 transition"
                        >
                            Register
                        </button>
                    </>
                ) : (
                    <div className="flex items-center gap-2">
                        <div className="flex items-center gap-2 bg-white/10 rounded-full px-3 py-1">
                            <User className="w-4 h-4" />
                            <span>{user.name || "User"}</span>
                        </div>
                        <button
                            onClick={handleLogout}
                            className="p-2 bg-red-600 rounded-full hover:bg-red-500 transition"
                            title="Logout"
                        >
                            <LogOut className="w-4 h-4" />
                        </button>
                    </div>
                )}
            </div>
        </header>
    );
}
