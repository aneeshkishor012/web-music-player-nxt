"use client";
import React, { useEffect, useState } from "react";
import axios from "axios";
import { Bell } from "lucide-react";

type Notification = {
    _id: string;
    title: string;
    message: string;
    createdAt: string;
    read: boolean;
};

export default function NotificationPanel() {
    const [open, setOpen] = useState(false);
    const [notifications, setNotifications] = useState<Notification[]>([]);

    useEffect(() => {
        fetchNotifications();
    }, []);

    const fetchNotifications = async () => {
        try {
            const res = await axios.get("/api/notifications");
            setNotifications(res.data || []);
        } catch (e) {
            console.log("Notification fetch failed");
        }
    };

    return (
        <div className="relative">
            <button
                onClick={() => setOpen(!open)}
                className="relative p-2 hover:bg-white/10 rounded-full"
            >
                <Bell className="text-white" />
                {notifications.some((n) => !n.read) && (
                    <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                )}
            </button>

            {open && (
                <div className="absolute right-0 mt-2 w-80 bg-white/10 backdrop-blur-lg rounded-xl border border-white/20 text-white shadow-xl z-50">
                    <div className="p-3 font-semibold border-b border-white/10">
                        Notifications
                    </div>
                    <div className="max-h-64 overflow-y-auto">
                        {notifications.length === 0 && (
                            <p className="p-4 text-gray-300 text-center">No notifications</p>
                        )}
                        {notifications.map((n) => (
                            <div
                                key={n._id}
                                className="p-3 border-b border-white/10 hover:bg-white/5 transition"
                            >
                                <div className="font-semibold">{n.title}</div>
                                <div className="text-sm">{n.message}</div>
                                <div className="text-xs text-gray-300 mt-1">
                                    {new Date(n.createdAt).toLocaleString()}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}
        </div>
    );
}
