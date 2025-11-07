import { connectDB } from "../../models/db";
import fetch from "node-fetch"; // or global fetch in newer Node
export default async function handler(req, res) {
    const { q, source = "jiosaavn" } = req.query;
    if (!q) return res.status(400).json({ error: "Missing q" });
    if (source === "jiosaavn") {
        // call a hosted jiosaavn API (example)
        const resp = await fetch(`${process.env.JIOSAAVN_API_URL}/search?query=${encodeURIComponent(q)}`);
        const data = await resp.json();
        return res.json({ source: "jiosaavn", data });
    } else {
        // fallback to ytmusicapiJS usage - you'd implement server wrapper using that lib
        return res.json({ source: "yt", data: [] });
    }
}
