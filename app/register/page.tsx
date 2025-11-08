"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import axios from "axios";
import { UserPlus, Mail, Lock } from "lucide-react";

export default function RegisterPage() {
    const router = useRouter();
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        setMessage(null);

        if (!name || !email || !password) {
            setError("All fields are required.");
            return;
        }

        try {
            setLoading(true);
            const res = await axios.post("/api/auth/register", {
                name,
                email,
                password,
            });

            if (res.data.success) {
                setMessage("✅ Registration successful! Redirecting to login...");
                setTimeout(() => router.push("/login"), 1500);
            } else {
                setError(res.data.error || "Registration failed.");
            }
        } catch (err: any) {
            setError(err.response?.data?.error || "Something went wrong.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-purple-700 to-indigo-900 text-white">
            <div className="bg-white/10 backdrop-blur-lg p-8 rounded-2xl shadow-xl w-full max-w-md">
                <h1 className="text-3xl font-bold text-center mb-6 flex items-center justify-center gap-2">
                    <UserPlus className="w-7 h-7 text-purple-300" />
                    Create Account
                </h1>

                <form onSubmit={handleSubmit} className="space-y-5">
                    {/* Name */}
                    <div>
                        <label className="block text-sm text-gray-300 mb-1">Name</label>
                        <div className="flex items-center bg-white/10 rounded-lg px-3 py-2">
                            <UserPlus className="w-4 h-4 text-gray-300 mr-2" />
                            <input
                                type="text"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                placeholder="Enter your name"
                                className="bg-transparent w-full outline-none text-white"
                            />
                        </div>
                    </div>

                    {/* Email */}
                    <div>
                        <label className="block text-sm text-gray-300 mb-1">Email</label>
                        <div className="flex items-center bg-white/10 rounded-lg px-3 py-2">
                            <Mail className="w-4 h-4 text-gray-300 mr-2" />
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Enter your email"
                                className="bg-transparent w-full outline-none text-white"
                            />
                        </div>
                    </div>

                    {/* Password */}
                    <div>
                        <label className="block text-sm text-gray-300 mb-1">Password</label>
                        <div className="flex items-center bg-white/10 rounded-lg px-3 py-2">
                            <Lock className="w-4 h-4 text-gray-300 mr-2" />
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter a strong password"
                                className="bg-transparent w-full outline-none text-white"
                            />
                        </div>
                    </div>

                    {/* Buttons */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-purple-600 hover:bg-purple-500 transition py-2 rounded-lg font-semibold"
                    >
                        {loading ? "Registering..." : "Register"}
                    </button>
                </form>

                {error && <p className="text-red-400 text-center mt-4">{error}</p>}
                {message && <p className="text-green-400 text-center mt-4">{message}</p>}

                <p className="text-center mt-6 text-sm text-gray-300">
                    Already have an account?{" "}
                    <span
                        onClick={() => router.push("/login")}
                        className="text-purple-400 hover:underline cursor-pointer"
                    >
                        Login
                    </span>
                </p>
            </div>
        </div>
    );
}
