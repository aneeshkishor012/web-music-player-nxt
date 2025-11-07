"use client";
import React, { useState } from "react";
import axios from "axios";
import { useRouter } from "next/navigation";  // ✅ add this import

type AuthMode = "login" | "register" | "forgot";

export default function AuthForm() {
    const router = useRouter(); // ✅ initialize router
    const [mode, setMode] = useState<AuthMode>("login");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [name, setName] = useState("");
    const [otp, setOtp] = useState("");
    const [message, setMessage] = useState("");

    const handleSubmit = async (e: any) => {
        e.preventDefault();
        setMessage("");

        try {
            if (mode === "login") {
                const res = await axios.post("/api/auth/login", { email, password });

                if (res.data.success) {
                    // ✅ Save token
                    localStorage.setItem("authToken", res.data.token);

                    // ✅ Feedback message
                    setMessage("Login successful! Redirecting...");

                    // ✅ Navigate to home page
                    setTimeout(() => router.push("/"), 1000);
                } else {
                    setMessage("Login failed. Please try again.");
                }
            } else if (mode === "register") {
                await axios.post("/api/auth/register", { name, email, password });
                setMessage("OTP sent to email / shown in notifications");
            } else if (mode === "forgot") {
                await axios.post("/api/auth/forgot", { email });
                setMessage("OTP sent for password reset");
            }
        } catch (error: any) {
            setMessage(error.response?.data?.error || "Something went wrong");
        }
    };

    return (
        <div className="max-w-md mx-auto bg-white/10 backdrop-blur-lg text-white rounded-2xl p-8 shadow-lg border border-white/20">
            <h2 className="text-2xl font-bold mb-6 text-center">
                {mode === "login"
                    ? "Login"
                    : mode === "register"
                        ? "Register"
                        : "Forgot Password"}
            </h2>

            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                {mode === "register" && (
                    <input
                        type="text"
                        placeholder="Full Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        className="p-3 rounded bg-white/20 focus:outline-none"
                    />
                )}

                <input
                    type="email"
                    placeholder="Email Address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="p-3 rounded bg-white/20 focus:outline-none"
                />

                {mode !== "forgot" && (
                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        className="p-3 rounded bg-white/20 focus:outline-none"
                    />
                )}

                <button
                    type="submit"
                    className="mt-2 bg-gradient-to-r from-pink-500 to-purple-500 py-3 rounded text-white font-semibold hover:opacity-90"
                >
                    {mode === "login"
                        ? "Login"
                        : mode === "register"
                            ? "Register"
                            : "Send OTP"}
                </button>
            </form>

            <p className="text-sm mt-4 text-center text-gray-200">{message}</p>

            <div className="mt-4 flex justify-center gap-4 text-sm">
                {mode !== "login" && (
                    <button onClick={() => setMode("login")} className="underline">
                        Login
                    </button>
                )}
                {mode !== "register" && (
                    <button onClick={() => setMode("register")} className="underline">
                        Register
                    </button>
                )}
                {mode !== "forgot" && (
                    <button onClick={() => setMode("forgot")} className="underline">
                        Forgot Password
                    </button>
                )}
            </div>
        </div>
    );
}
