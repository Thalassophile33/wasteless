import { useState } from "react";
import { api } from "../api";

export default function Assistant() {
  const [msgs, setMsgs] = useState([]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);

  const send = async () => {
    if (!text.trim() || busy) return;
    const q = text;
    setText("");
    setBusy(true);
    setMsgs((m) => [...m, { role: "user", text: q }]);

    try {
      const r = await api("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: q }),
      });
      setMsgs((m) => [
        ...m,
        { role: "bot", text: r.answer, sources: r.sources, ok: r.sufficient_evidence },
      ]);
    } catch {
      setMsgs((m) => [
        ...m,
        { role: "bot", text: "The assistant is unavailable right now.", sources: [] },
      ]);
    }
    setBusy(false);
  };

  return (
    <div>
      <h2>AI Knowledge Assistant</h2>
      <p><i>General guidance from the listed sources, not a certified food-safety assessment.</i></p>

      {msgs.map((m, i) => (
        <div key={i} style={{ margin: "10px 0" }}>
          <b>{m.role === "user" ? "You" : "Assistant"}:</b> {m.text}
          {m.ok === false && (
            <div style={{ color: "#b36b00" }}>Not enough evidence found.</div>
          )}
          {m.sources && m.sources.map((s, j) => (
            <div key={j} style={{ fontSize: 12, color: "#555", marginLeft: 12 }}>
              [{j + 1}]{" "}
              {s.url ? (
                <a href={s.url} target="_blank" rel="noreferrer">{s.title}</a>
              ) : (
                s.title
              )}
              : {s.snippet}
            </div>
          ))}
        </div>
      ))}

      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        onKeyDown={(e) => e.key === "Enter" && send()}
        style={{ width: "60%" }}
        placeholder="Ask about food storage or waste data..."
      />
      <button onClick={send} disabled={busy}>
        {busy ? "Thinking..." : "Send"}
      </button>
    </div>
  );
}