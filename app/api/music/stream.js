import ytdl from "ytdl-core";
export default async function handler(req, res) {
    const { url, quality = "high", action = "stream" } = req.query;
    if (!url) return res.status(400).end();
    // check user auth + rate limiting here
    try {
        // validate url (YouTube) or if JioSaavn direct mp3 url provided, proxy that
        if (url.includes("youtube.com") || url.includes("youtu.be")) {
            // map quality param to itag or filter
            const format = quality === "low" ? { quality: "lowestaudio" } : { quality: "highestaudio" };
            res.setHeader('Content-Disposition', `attachment; filename="track.mp3"`);
            const stream = ytdl(url, format);
            stream.pipe(res);
        } else {
            // if url is direct mp3 (from jiosaavn api), proxy it
            const fetchResp = await fetch(url);
            res.setHeader('Content-Type', fetchResp.headers.get("content-type"));
            fetchResp.body.pipe(res);
        }
    } catch (e) {
        console.error(e);
        res.status(500).json({ error: "stream error" });
    }
}
