import { useEffect, useRef, useState } from "react";
import "./ChatBot.css";

/* =========================================================
   CAMPUS LOCATIONS (kept in sync with App.jsx's list so the
   bot can answer "where is X" without needing new props)
========================================================= */

const CAMPUS_LOCATIONS = {
  "Block 32": [31.2525, 75.7042],
  "Block 34": [31.25162, 75.70463],
  "Central Library": [31.2522, 75.705],
  "Food Court": [31.252, 75.7047],
  "Shanti Devi Mittal Auditorium": [31.2519, 75.7051],
  "Main Gate": [31.259885233338053, 75.7057881141131],
  Unipolis: [31.25506976360236, 75.70476096095662],
  "Uni Health Centre": [31.258179019123926, 75.7065485174855],
  "Sh. Baldevraj Mittal Auditorium": [31.25844215856735, 75.70753509241634],
  "LPU Main Gate Parking": [31.259885233338053, 75.7057881141131],
  "Shri Bal": [31.256748032914246, 75.70753070318587],
};

/* =========================================================
   SMALL FAQ KNOWLEDGE BASE
========================================================= */

const FAQ = [
  {
    keywords: ["report", "lost", "post", "submit"],
    answer:
      "To report a lost or found item, open the 🔎 Lost & Found section from the menu and tap the button to add a new item. Add a description, pick the location on the map, and leave a contact number so people can reach you.",
  },
  {
    keywords: ["event", "create event", "organize"],
    answer:
      "To create a campus event, go to 📅 Events and fill in the event form (name, description, date, time, location, organizer, contact). New events start as 'Pending' until an admin approves them.",
  },
  {
    keywords: ["admin", "approve"],
    answer:
      "Only admin accounts can approve events and manage Lost & Found reports from the 🛡️ Admin panel.",
  },
  {
    keywords: ["contact", "reach", "call", "phone"],
    answer:
      "Each Lost & Found item and event listing includes a contact number for the person who posted it — check the listing itself for that detail.",
  },
  {
    keywords: ["what are you", "who are you", "help", "what can you do"],
    answer:
      "I'm the Campus Connect assistant. I can help you search Lost & Found items, check upcoming events, find campus locations, or explain how to use the app.",
  },
];

const STOPWORDS = new Set([
  "the","a","an","is","are","was","were","i","my","me","for","to","of","in","on","at","did","does","do","find","found","lost","item","items","any","anyone","has","have","seen","it","that","this","please","can","you","tell","about","where","what","who","when",
]);

function extractKeywords(text) {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOPWORDS.has(w));
}

function daysAgo(createdAt) {
  if (!createdAt) return null;
  const diff = Date.now() - Number(createdAt);
  const d = Math.floor(diff / (24 * 60 * 60 * 1000));
  if (d <= 0) return "today";
  if (d === 1) return "1 day ago";
  return `${d} days ago`;
}

/* =========================================================
   LOCAL ANSWER ENGINE
========================================================= */

function searchLostFound(items, keywords) {
  if (!items?.length || !keywords.length) return [];
  return items
    .map((item) => {
      const haystack = `${item.name || ""} ${item.description || ""} ${
        item.location || ""
      } ${item.locationDescription || ""}`.toLowerCase();
      const score = keywords.reduce(
        (acc, kw) => acc + (haystack.includes(kw) ? 1 : 0),
        0
      );
      return { item, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((x) => x.item);
}

function searchEvents(events, keywords) {
  const approved = (events || []).filter((e) => e.status === "Approved");
  if (!keywords.length) return approved.slice(0, 3);
  const matched = approved
    .map((event) => {
      const haystack = `${event.name || ""} ${event.description || ""} ${
        event.location || ""
      } ${event.type || ""}`.toLowerCase();
      const score = keywords.reduce(
        (acc, kw) => acc + (haystack.includes(kw) ? 1 : 0),
        0
      );
      return { event, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((x) => x.event);
  return matched;
}

function findLocationMatch(text) {
  const lower = text.toLowerCase();
  return Object.keys(CAMPUS_LOCATIONS).find((loc) =>
    lower.includes(loc.toLowerCase())
  );
}

function localAnswer(text, lostFoundItems, events) {
  const lower = text.toLowerCase();
  const keywords = extractKeywords(text);

  // Greeting
  if (/^(hi|hello|hey)\b/.test(lower.trim())) {
    return "Hey! Ask me about lost & found items, upcoming events, or campus locations — or ask how to use the app.";
  }

  // Location lookup
  const location = findLocationMatch(text);
  if (location && /where|location|find/.test(lower)) {
    return `📍 ${location} is on the campus map — open the home map view and look for its marker, or tap it in Events/Lost & Found when selecting a location.`;
  }

  // Lost & found intent
  if (/lost|found|item/.test(lower)) {
    const matches = searchLostFound(lostFoundItems, keywords);
    if (matches.length) {
      const lines = matches.map((item) => {
        const when = daysAgo(item.createdAt);
        return `• "${item.description}" — near ${item.location}${
          item.locationDescription ? ` (${item.locationDescription})` : ""
        }${when ? `, posted ${when}` : ""}. Contact: ${item.contact}`;
      });
      return `I found ${matches.length} matching Lost & Found report${
        matches.length > 1 ? "s" : ""
      }:\n${lines.join("\n")}`;
    }
    if (keywords.length) {
      return "I couldn't find a matching Lost & Found report for that yet. You can check the 🔎 Lost & Found section directly, or post a new report there.";
    }
  }

  // Events intent
  if (/event|happening|today|this week|schedule/.test(lower)) {
    const matches = searchEvents(events, keywords);
    if (matches.length) {
      const lines = matches.map(
        (e) => `• ${e.name} — ${e.date} at ${e.time}, ${e.location}`
      );
      return `Here's what I found in Events:\n${lines.join("\n")}`;
    }
    return "I don't see any approved events matching that right now — check the 📅 Events section for the full list.";
  }

  // FAQ
  const faqHit = FAQ.find((entry) =>
    entry.keywords.some((kw) => lower.includes(kw))
  );
  if (faqHit) return faqHit.answer;

  return null;
}

/* =========================================================
   OPTIONAL AI FALLBACK (user-supplied API key, OpenAI-style
   chat completions endpoint — e.g. OpenAI, Groq, OpenRouter)
========================================================= */

async function askAI({ apiBase, apiKey, model, history, context }) {
  const systemPrompt = `You are the Campus Connect assistant for LPU students. Answer briefly and helpfully. Use this live app data if relevant, but don't invent items or events that aren't listed:\n${context}`;

  const res = await fetch(`${apiBase.replace(/\/$/, "")}/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: model || "gpt-4o-mini",
      messages: [{ role: "system", content: systemPrompt }, ...history],
      max_tokens: 300,
    }),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`AI request failed (${res.status}): ${errText}`);
  }

  const data = await res.json();
  return data?.choices?.[0]?.message?.content?.trim() || "Sorry, I couldn't generate a response.";
}

function buildContext(lostFoundItems, events) {
  const items = (lostFoundItems || [])
    .slice(0, 10)
    .map(
      (i) =>
        `- Lost/Found: "${i.description}" near ${i.location}, contact ${i.contact}`
    )
    .join("\n");
  const evs = (events || [])
    .filter((e) => e.status === "Approved")
    .slice(0, 10)
    .map((e) => `- Event: ${e.name} on ${e.date} ${e.time} at ${e.location}`)
    .join("\n");
  return `${items}\n${evs}`.trim() || "No live items or events right now.";
}

/* =========================================================
   CHATBOT COMPONENT
========================================================= */

export default function Chatbot({ lostFoundItems, events }) {
  const [open, setOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [messages, setMessages] = useState([
    {
      role: "bot",
      text: "Hi! I'm the Campus Connect assistant. Ask me about lost & found items, events, or campus locations.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  const [apiKey, setApiKey] = useState(
    () => localStorage.getItem("campusconnect_ai_key") || ""
  );
  const [apiBase, setApiBase] = useState(
    () =>
      localStorage.getItem("campusconnect_ai_base") ||
      "https://api.openai.com/v1"
  );
  const [apiModel, setApiModel] = useState(
    () => localStorage.getItem("campusconnect_ai_model") || "gpt-4o-mini"
  );

  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  const saveSettings = () => {
    localStorage.setItem("campusconnect_ai_key", apiKey.trim());
    localStorage.setItem("campusconnect_ai_base", apiBase.trim());
    localStorage.setItem("campusconnect_ai_model", apiModel.trim());
    setSettingsOpen(false);
  };

  const sendMessage = async (rawText) => {
    const text = rawText.trim();
    if (!text || loading) return;

    const userMsg = { role: "user", text };
    setMessages((prev) => [...prev, userMsg]);
    setInput("");

    const local = localAnswer(text, lostFoundItems, events);

    if (local) {
      setMessages((prev) => [...prev, { role: "bot", text: local }]);
      return;
    }

    if (!apiKey) {
      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          text: "I don't have a specific answer for that from the app's data. You can browse Lost & Found or Events directly — or add an AI key in chat settings (⚙️) for smarter, free-form answers.",
        },
      ]);
      return;
    }

    setLoading(true);
    try {
      const history = [...messages, userMsg]
        .filter((m) => m.role === "user" || m.role === "bot")
        .slice(-8)
        .map((m) => ({
          role: m.role === "bot" ? "assistant" : "user",
          content: m.text,
        }));

      const reply = await askAI({
        apiBase,
        apiKey,
        model: apiModel,
        history,
        context: buildContext(lostFoundItems, events),
      });

      setMessages((prev) => [...prev, { role: "bot", text: reply }]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: "bot",
          text: `I couldn't reach the AI service (${err.message}). Check your API key/settings, or ask me about Lost & Found / Events directly.`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSend = () => sendMessage(input);

  const QUICK_REPLIES = [
    { label: "🔎 How to report", query: "How do I make a report?" },
    { label: "📅 Events", query: "What events are happening?" },
    { label: "📍 Find a location", query: "Where is the Central Library?" },
    { label: "🤖 What can you do?", query: "What can you do?" },
  ];

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      <button
        type="button"
        className="chatbot-fab"
        onClick={() => setOpen((v) => !v)}
        aria-label="Open assistant"
      >
        {open ? "✕" : "💬"}
      </button>

      {open && (
        <div className="chatbot-panel">
          <div className="chatbot-header">
            <span>Campus Assistant</span>
            <button
              type="button"
              className="chatbot-settings-btn"
              onClick={() => setSettingsOpen((v) => !v)}
              aria-label="Assistant settings"
            >
              ⚙️
            </button>
          </div>

          {settingsOpen && (
            <div className="chatbot-settings">
              <p className="chatbot-settings-note">
                Optional: add an API key to let the assistant answer
                free-form questions using AI (OpenAI-compatible endpoint).
                The key is stored only on this device.
              </p>
              <label>API base URL</label>
              <input
                type="text"
                value={apiBase}
                onChange={(e) => setApiBase(e.target.value)}
                placeholder="https://api.openai.com/v1"
              />
              <label>API key</label>
              <input
                type="password"
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="sk-..."
              />
              <label>Model</label>
              <input
                type="text"
                value={apiModel}
                onChange={(e) => setApiModel(e.target.value)}
                placeholder="gpt-4o-mini"
              />
              <button
                type="button"
                className="chatbot-settings-save"
                onClick={saveSettings}
              >
                Save
              </button>
            </div>
          )}

          <div className="chatbot-messages" ref={scrollRef}>
            {messages.map((m, idx) => (
              <div
                key={idx}
                className={`chatbot-bubble ${
                  m.role === "user" ? "chatbot-bubble-user" : "chatbot-bubble-bot"
                }`}
              >
                {m.text}
              </div>
            ))}
            {loading && (
              <div className="chatbot-bubble chatbot-bubble-bot chatbot-typing">
                Thinking…
              </div>
            )}
          </div>

          <p className="chatbot-input-label">
            Ask me anything about campus, lost items, or events
          </p>

          {messages.length <= 1 && (
            <div className="chatbot-quick-replies">
              {QUICK_REPLIES.map((qr) => (
                <button
                  key={qr.label}
                  type="button"
                  className="chatbot-chip"
                  onClick={() => sendMessage(qr.query)}
                  disabled={loading}
                >
                  {qr.label}
                </button>
              ))}
            </div>
          )}

          <div className="chatbot-input-row">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask about lost items, events…"
            />
            <button type="button" onClick={handleSend} disabled={loading}>
              Send
            </button>
          </div>
        </div>
      )}
    </>
  );
}
