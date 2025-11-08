"use client";
import React, { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";
import { Lock, Mail, LogIn } from "lucide-react";

type AuthMode = "login" | "forgot";

export default function loginPage() {
    const router = useRouter();
    const [mode, setMode] = useState<AuthMode>("login");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessage("");
        setLoading(true);

        try {
            if (mode === "login") {
                const res = await axios.post("/api/auth/login", { email, password });

                if (res.data.success) {
                    localStorage.setItem("authToken", res.data.token);
                    localStorage.setItem("userEmail", email);
                    setMessage("✅ Login successful! Redirecting...");
                    setTimeout(() => router.push("/"), 1500);
                } else {
                    setMessage(res.data.error || "Login failed. Please try again.");
                }
            }

            if (mode === "forgot") {
                const res = await axios.post("/api/auth/forgot", { email });
                setMessage(res.data.message || "OTP sent to your email.");
            }
        } catch (error: any) {
            setMessage(error.response?.data?.error || "⚠️ Something went wrong.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-700 to-indigo-900 text-white">
            <div className="bg-white/10 backdrop-blur-lg p-8 rounded-2xl shadow-xl w-full max-w-md border border-white/20">
                {/* Header */}
                <h1 className="text-3xl font-bold text-center mb-6 flex items-center justify-center gap-2">
                    <LogIn className="w-7 h-7 text-purple-300" />
                    {mode === "login" ? "Welcome Back" : "Forgot Password"}
                </h1>

                <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Email Field */}
                    <div>
                        <label className="block text-sm text-gray-300 mb-1">Email</label>
                        <div className="flex items-center bg-white/10 rounded-lg px-3 py-2">
                            <Mail className="w-5 h-5 text-gray-300 mr-2" />
                            <input
                                type="email"
                                placeholder="Enter your email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                required
                                className="bg-transparent w-full outline-none text-white placeholder-gray-300"
                            />
                        </div>
                    </div>

                    {/* Password Field (only for Login) */}
                    {mode === "login" && (
                        <div>
                            <label className="block text-sm text-gray-300 mb-1">Password</label>
                            <div className="flex items-center bg-white/10 rounded-lg px-3 py-2">
                                <Lock className="w-5 h-5 text-gray-300 mr-2" />
                                <input
                                    type="password"
                                    placeholder="Enter your password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                    className="bg-transparent w-full outline-none text-white placeholder-gray-300"
                                />
                            </div>
                        </div>
                    )}

                    {/* Submit Button */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-purple-600 hover:bg-purple-500 transition py-2 rounded-lg font-semibold"
                    >
                        {loading
                            ? "Processing..."
                            : mode === "login"
                                ? "Login"
                                : "Send OTP"}
                    </button>

                    {/* 🚀 Direct Go to Main Page */}
                    <button
                        type="button"
                        onClick={() => router.push("/")}
                        className="w-full bg-gradient-to-r from-pink-500 to-purple-500 hover:opacity-90 transition py-2 rounded-lg font-semibold text-white"
                    >
                        Go to Main Page
                    </button>
                </form>

                {/* Feedback Message */}
                {message && (
                    <p
                        className={`text-center mt-4 text-sm ${message.includes("✅")
                            ? "text-green-400"
                            : message.includes("⚠️")
                                ? "text-yellow-400"
                                : "text-red-400"
                            }`}
                    >
                        {message}
                    </p>
                )}

                {/* Links Section */}
                <p className="text-center mt-6 text-sm text-gray-300">
                    {mode === "login" ? (
                        <>
                            Forgot your password?{" "}
                            <span
                                onClick={() => setMode("forgot")}
                                className="text-purple-400 hover:underline cursor-pointer"
                            >
                                Reset
                            </span>
                        </>
                    ) : (
                        <>
                            Remembered your password?{" "}
                            <span
                                onClick={() => setMode("login")}
                                className="text-purple-400 hover:underline cursor-pointer"
                            >
                                Login
                            </span>
                        </>
                    )}
                </p>

                {/* Register Redirect */}
                <p className="text-center mt-2 text-sm text-gray-300">
                    Don’t have an account?{" "}
                    <span
                        onClick={() => router.push("/register")}
                        className="text-purple-400 hover:underline cursor-pointer"
                    >
                        Register
                    </span>
                </p>
            </div>
        </div>
    );
}
