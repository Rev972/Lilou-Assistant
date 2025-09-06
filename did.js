export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();

  const { text } = req.body;

  try {
    const response = await fetch("https://api.d-id.com/talks", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${process.env.DID_API_KEY}`,
      },
      body: JSON.stringify({
        script: { type: "text", input: text },
        source_url: "https://your-domain.com/lilou-avatar.png"
      }),
    });

    const data = await response.json();
    const videoUrl = data.result_url;

    res.status(200).json({ videoUrl });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Errore D-ID" });
  }
}
