import { useState, useEffect, useRef } from "react";
import Select from "react-select";
import { MdChat } from "react-icons/md";
import { COUNTRIES } from "./constants.js";
import { getMe } from "../api.js";

export default function ChatWidget({username}) {
  const [open, setOpen] = useState(false);
  const [country, setCountry] = useState(null);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const lastSeenRef = useRef(null);
  const bottomRef = useRef(null);

  const countryOptions = COUNTRIES.map(c => ({ value: c.code, label: c.name }));

  // Determine if logged-in user is admin
  useEffect(() => {
    async function fetchUser() {
      const token = localStorage.getItem("token");
      if (!token) return;
      try {
        const user = await getMe(token);
        setIsAdmin(user.role === "admin");
      } catch (err) {
        console.log(err.message);
      }
    }
    fetchUser();
  },[]);

  // Reset messages when room (country) changes
  useEffect(() => {
    setMessages([]);
    lastSeenRef.current = null;
  },[country]);

  // Polling: fetch new messages every 3s while panel open + country picked
  useEffect(() => {
    if (!open || !country) return;
    let cancelled = false;

    async function fetchMessages() {
      const token = localStorage.getItem("token");
      const params = new URLSearchParams({ country: country.label });
      if (lastSeenRef.current)params.set("since",lastSeenRef.current);

      try {
        const res = await fetch(`/api/chat?${params}`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.ok || cancelled) return;
        const data = await res.json();
        if (data.length > 0) {
            setMessages(prev => {
              const seen = new Set(prev.map(m => m._id));
              const fresh = data.filter(m => !seen.has(m._id));
              if (fresh.length === 0) return prev;
              return [...prev,...fresh];
            });
            lastSeenRef.current = data[data.length - 1].createdAt;
          }
      } catch (err) {
        console.log(err);
      }
    }

    fetchMessages();
    const id = setInterval(fetchMessages,3000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  },[open,country]);

  const isFirstScrollRef = useRef(true);

  useEffect(() => {
    isFirstScrollRef.current = true;
  },[open,country]);

  // Scroll to bottom whenever messages change
  useEffect(() => {
    if (!open || messages.length === 0) return;
    bottomRef.current?.scrollIntoView({
      behavior: isFirstScrollRef.current ? "auto" : "smooth",
    });
    isFirstScrollRef.current = false;
  },[messages,open]);
  
  async function deleteMessage(id) {
    const token = localStorage.getItem("token");
    try {
      const res = await fetch(`/api/chat/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        localStorage.removeItem("token");
        window.location.href = "/";
        return;
      }
      if (!res.ok) {
        console.log("Failed to delete message");
        return;
      }
      setMessages(prev => prev.filter(m => m._id !== id));
    } catch (err) {
      console.log(err);
    }
  }

  async function sendMessage() {
    if (!input.trim() || !country) return;
    setSending(true);
    const token = localStorage.getItem("token");
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          country: country.label,
          text: input.trim(),
        }),
      });
      if (res.ok) {
        const msg = await res.json();
        setMessages(prev =>
          prev.some(m => m._id === msg._id) ? prev : [...prev, msg]
        );
        lastSeenRef.current = msg.createdAt;
        setInput("");
      }
    } catch (err) {
      console.log(err);
    } finally {
      setSending(false);
    }
  }

  return (
    <div className="Chat-div">
      <button className="chat_main_btn" aria-label="Open chat" onClick={() => setOpen(!open)}>
        <MdChat />
      </button>

      {open && (
        <div className="chat_panel">
          <div className="chat_upper_panel">
            <span className="title">Destination Chat</span>
            <button className="exit_chat" onClick={() => setOpen(false)}>&#10006;</button>
          </div>

          <div className="chat_filter_panel">
            <Select
              classNamePrefix="rs"
              options={countryOptions}
              aria-label="country"
              value={country}
              onChange={setCountry}
              placeholder="Pick a country..."
              isClearable
            />
          </div>

          <div className="chat_messages">
            {!country ? (
                <div className="chat_empty">Pick a country to join the chat</div>
            ) : messages.length === 0 ? (
                <div className="chat_empty">No messages yet. Be the first!</div>
            ) : (
                messages.map(m => (
                <div
                    key={m._id}
                    className={`chat_msg ${m.username === username ? "mine" : ""}`}
                >
                    <div className="chat_msg-meta">
                    <span className="chat_msg-user">{m.username}</span>
                    {(m.username === username || isAdmin) && (
                      <button
                        className="chat_msg-delete"
                        onClick={() => deleteMessage(m._id)}
                        title="Delete message"
                      >
                        &times;
                      </button>
                    )}
                    </div>
                    <div className="chat_msg-text">{m.text}</div>
                </div>
                ))
            )}
            <div ref={bottomRef} />
            </div>
            

          <div className="chat_input_panel">
          
            <input
              type="text"
              className="chat_input"
              aria-label="Chat message"
              placeholder={country ? "Type a message..." : "Select a country first"}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === "Enter" && sendMessage()}
              disabled={!country || sending}
              maxLength={500}
            />
            <button
              className="chat_send_btn"
              onClick={sendMessage}
              disabled={!input.trim() || !country || sending}
            >
              <span style={{ transform: "translateY(2px)" }}>&crarr;</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}