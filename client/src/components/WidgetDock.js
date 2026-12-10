import { useEffect, useState } from "react";
import { BsRobot } from "react-icons/bs";
import { MdChat, MdTranslate } from "react-icons/md";
import AiWidget from "./AiWidget.js";
import ChatWidget from "./ChatWidget.js";
import TranslateWidget from "./TranslateWidget.js";

// One strip for the floating tools; only one panel is open at a time
export default function WidgetDock({ showChat, username }) {
  const [open, setOpen] = useState(null);
  const close = () => setOpen(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const tools = [
    showChat && { id: "chat", label: "Destination chat", icon: <MdChat /> },
    { id: "ai", label: "Travel assistant", icon: <BsRobot /> },
    { id: "translate", label: "Translator", icon: <MdTranslate /> },
  ].filter(Boolean);

  return (
    <div className={`widget_dock${open ? " has_open" : ""}`}>
      {showChat && <ChatWidget username={username} open={open === "chat"} onClose={close} />}
      <AiWidget open={open === "ai"} onClose={close} />
      <TranslateWidget open={open === "translate"} onClose={close} />

      <nav className="dock_bar" aria-label="Travel tools">
        {tools.map((tool) => (
          <button
            key={tool.id}
            type="button"
            className={`dock_btn${open === tool.id ? " active" : ""}`}
            aria-label={tool.label}
            aria-expanded={open === tool.id}
            onClick={() => setOpen(open === tool.id ? null : tool.id)}
          >
            {tool.icon}
            <span className="dock_tip" aria-hidden="true">{tool.label}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
