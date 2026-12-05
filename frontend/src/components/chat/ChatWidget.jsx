import { useEffect, useRef, useState } from "react";
import { MessageCircle, RefreshCw, Send, X } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "@/hooks/useAuth";
import { refreshSession } from "@/lib/api";
import { connectSocket, disconnectSocket } from "@/lib/socket";
import { Button } from "@/components/ui/Button";
import { ChatMessage } from "./ChatMessage";
import styles from "./ChatWidget.module.scss";

const EXAMPLE_PROMPTS = [
  "Red sneakers under Rs 2000",
  "Gift ideas under Rs 1000",
];

export function ChatWidget() {
  const { isAuthenticated } = useAuth();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [connectError, setConnectError] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing, open]);

  useEffect(() => {
    if (!open || !isAuthenticated) return;

    const socket = connectSocket();

    const handleConnect = () => setConnectError(false);

    const handleMessage = (text) => {
      setMessages((prev) => [...prev, { role: "assistant", text: String(text) }]);
      setTyping(false);
    };

    const handleError = (err) => {
      toast.error(err?.message || "AI Buddy error");
      setTyping(false);
    };

    const handleConnectError = () => {
      setConnectError(true);
      setTyping(false);
    };

    socket.on("connect", handleConnect);
    socket.on("message", handleMessage);
    socket.on("error", handleError);
    socket.on("connect_error", handleConnectError);

    return () => {
      socket.off("connect", handleConnect);
      socket.off("message", handleMessage);
      socket.off("error", handleError);
      socket.off("connect_error", handleConnectError);
      disconnectSocket();
    };
  }, [open, isAuthenticated]);

  if (!isAuthenticated) return null;

  const handleRetry = async () => {
    try {
      await refreshSession();
    } catch {
      // session refresh fail ho tab bhi reconnect try karo
    }
    setConnectError(false);
    connectSocket();
  };

  const handleSend = (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || typing) return;

    const socket = connectSocket();
    setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
    setInput("");
    setTyping(true);
    socket.emit("message", trimmed);
  };

  return (
    <div className={styles.root}>
      {open && (
        <section className={styles.panel} aria-label="AI Buddy Chat">
          <header className={styles.header}>
            <div>
              <h2 className={styles.title}>AI Buddy</h2>
              <p className={styles.subtitle}>Ask for product ideas</p>
            </div>
            <button
              type="button"
              className={styles.closeBtn}
              onClick={() => setOpen(false)}
              aria-label="Close chat"
            >
              <X size={18} />
            </button>
          </header>

          {connectError && (
            <div className={styles.errorBanner}>
              <span>AI Buddy is unavailable right now.</span>
              <Button size="sm" variant="secondary" onClick={handleRetry}>
                <RefreshCw size={12} />
                Retry
              </Button>
            </div>
          )}

          <div className={styles.messages}>
            {messages.length === 0 ? (
              <div className={styles.empty}>
                <p className={styles.emptyText}>
                  Hi! Tell me what you&apos;re looking for on TradeMint.
                </p>
                <div className={styles.chips}>
                  {EXAMPLE_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      className={styles.chip}
                      onClick={() => setInput(prompt)}
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              messages.map((msg, idx) => (
                <ChatMessage key={idx} role={msg.role} text={msg.text} />
              ))
            )}

            {typing && <p className={styles.typing}>AI Buddy is typing...</p>}
            <div ref={bottomRef} />
          </div>

          <form className={styles.form} onSubmit={handleSend}>
            <input
              type="text"
              name="message"
              className={styles.input}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask AI Buddy..."
              aria-label="Message AI Buddy"
            />
            <Button type="submit" size="sm" disabled={!input.trim() || typing} aria-label="Send">
              <Send size={15} />
            </Button>
          </form>
        </section>
      )}

      <button
        type="button"
        className={styles.fab}
        onClick={() => setOpen((prev) => !prev)}
        aria-label={open ? "Close AI Buddy" : "Open AI Buddy"}
      >
        {open ? <X size={22} /> : <MessageCircle size={22} />}
      </button>
    </div>
  );
}
