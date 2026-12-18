// svg-hosting (takker99) の Node 版移植。
// 元の Deno 版 api/svg.ts と同じ挙動: ?url=<SVGテキストのURL> を取得して
// image/svg+xml として返す。/scrapbox.io/... 経由の転送は vercel.json 側。
module.exports = async (req, res) => {
  const url = new URL(req.url, `https://${req.headers.host}`);
  const svgURL = url.searchParams.get("url");
  if (!svgURL) return res.status(400).send("No svg URL found.");

  let target;
  try {
    target = new URL(svgURL);
  } catch {
    return res.status(400).send("Invalid svg URL.");
  }
  if (target.hostname === url.hostname) {
    return res.status(400).send("Recursive URL is forbidden.");
  }

  try {
    const response = await fetch(svgURL);
    if (!response.ok) throw new Error("Image response is not OK");
    const text = await response.text();
    if (!text.trim()) throw new Error("Image is empty");
    res.setHeader("Content-Type", "image/svg+xml; charset=utf-8");
    res.setHeader("Cache-Control", "max-age=60");
    return res.status(200).send(text);
  } catch (e) {
    return res.status(400).send(e.message);
  }
};
