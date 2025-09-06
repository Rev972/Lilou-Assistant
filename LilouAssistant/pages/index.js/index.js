import { useState } from "react";
import { motion } from "framer-motion";

export default function LilouAssistant() {
  const [messages, setMessages] = useState([
    { role: "system", content: "Ciao, sono Lilou, la tua segretaria virtuale!" },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [videoUrl, setVideoUrl] = useState(null);

  const handleSend = async () => {
    if (!input.trim()) return;
    const newMessages = [...messages, { role: "user", content: input }];
    setMessages(newMessages);
    setInput("");
    setLoading(true);

    try {
      // 1. ChatGPT API
      const gptResponse = await fetch("/api/chatgpt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: input }),
      });
      const gptData = await gptResponse.json();
      const reply = gptData.reply || "Risposta non disponibile.";

      setMessages((prev) => [...prev, { role: "assistant", content: reply }]);

      // 2. D-ID API
      const didResponse = await fetch("/api/did", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: reply }),
      });
      const didData = await didResponse.json();
      if (didData.videoUrl) setVideoUrl(didData.videoUrl);
    } catch (err) {
      console.error("Errore:", err);
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Si è verificato un errore." },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="mb-6"
      >
        {videoUrl ? (
          <video
            src={videoUrl}
            autoPlay
            controls
            className="w-64 h-64 rounded-2xl shadow-lg border-4 border-white object-cover"
          />
        ) : (
          <img
            src="/lilou-avatar.png"
            alt="Lilou Avatar"
            className="w-40 h-40 rounded-full shadow-lg border-4 border-white object-cover"
          />
        )}
      </motion.div>

      <div className="w-full max-w-xl bg-white shadow-xl rounded-2xl p-4 space-y-4">
        <div className="h-80 overflow-y-auto space-y-2">
          {messages.map((msg, i) => (
            <div
              key={i}
              className={`p-3 rounded-xl max-w-xs ${
                msg.role === "user"
                  ? "bg-blue-500 text-white ml-auto"
                  : msg.role === "assistant"
                  ? "bg-gray-200 text-gray-800"
                  : "text-gray-600 italic"
              }`}
            >
              {msg.content}
            </div>
          ))}
        </div>

        <div className="flex space-x-2">
          <input
            className="flex-1 border rounded-xl px-3 py-2"
            placeholder="Scrivi a Lilou..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSend()}
          />
          <button
            onClick={handleSend}
            disabled={loading}
            className="bg-blue-600 text-white px-4 py-2 rounded-xl shadow"
          >
            {loading ? "..." : "Invia"}
          </button>
        </div>
      </div>
    </div>
  );
}
