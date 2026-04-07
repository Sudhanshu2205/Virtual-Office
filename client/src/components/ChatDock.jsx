import { useEffect, useRef, useState } from "react";
import { MAX_CHAT_LENGTH } from "@/utils/constants";

function formatTime(timestamp) {
  return new Intl.DateTimeFormat([], {
    hour: "numeric",
    minute: "2-digit"
  }).format(new Date(timestamp));
}

export default function ChatDock({
  selfId,
  activeConnection,
  connectedUsers,
  selectedPeerId,
  messages,
  onSelectPeer,
  onSendMessage
}) {
  const [draft, setDraft] = useState("");
  const [isSending, setIsSending] = useState(false);
  const messageListRef = useRef(null);

  useEffect(() => {
    setDraft("");
  }, [activeConnection?.roomId]);

  useEffect(() => {
    const messageList = messageListRef.current;

    if (!messageList) {
      return;
    }

    messageList.scrollTo({
      top: messageList.scrollHeight,
      behavior: "smooth"
    });
  }, [messages, activeConnection?.roomId]);

  async function submitDraft() {
    if (!activeConnection || !draft.trim() || isSending) {
      return;
    }

    setIsSending(true);
    const response = await onSendMessage(activeConnection.roomId, draft);
    setIsSending(false);

    if (response?.ok) {
      setDraft("");
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    await submitDraft();
  }

  async function handleComposerKeyDown(event) {
    if (event.key !== "Enter" || event.shiftKey) {
      return;
    }

    event.preventDefault();
    await submitDraft();
  }

  if (!activeConnection) {
    return null;
  }

  return (
    <section className="flex h-full min-h-[620px] flex-col overflow-hidden rounded-[28px] border border-black/8 bg-white text-[#0f172a] shadow-[0_26px_70px_rgba(15,23,42,0.2)]">
      <div className="border-b border-black/6 px-5 py-4">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs uppercase tracking-[0.28em] text-[#94a3b8]">Chat</p>
            <h2 className="mt-1 text-xl font-semibold text-[#0f172a]">
              {activeConnection.displayName}
            </h2>
          </div>
          <span className="rounded-full bg-emerald-100 px-3 py-2 text-xs font-semibold uppercase tracking-[0.22em] text-emerald-700">
            In range
          </span>
        </div>
        <p className="mt-2 text-xs uppercase tracking-[0.22em] text-[#94a3b8]">
          Distance: {activeConnection.distance}px
        </p>

        {connectedUsers.length > 1 ? (
          <div className="mt-4 flex flex-wrap gap-2">
            {connectedUsers.map((connection) => {
              const selected = connection.userId === selectedPeerId;

              return (
                <button
                  key={connection.userId}
                  type="button"
                  onClick={() => onSelectPeer(connection.userId)}
                  className={`rounded-full px-3 py-2 text-sm transition ${
                    selected
                      ? "bg-[#1e293b] text-white"
                      : "bg-[#f1f5f9] text-[#334155] hover:bg-[#e2e8f0] hover:text-[#0f172a]"
                  }`}
                >
                  {connection.avatarGlyph} {connection.displayName}
                </button>
              );
            })}
          </div>
        ) : null}
      </div>

      <div ref={messageListRef} className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
        {messages.length === 0 ? (
          <div className="rounded-[28px] border border-dashed border-black/10 bg-[#f8fafc] px-5 py-6 text-sm text-[#64748b]">
            Say hello. This private room stays active while both of you remain within
            proximity.
          </div>
        ) : null}

        {messages.map((message) => {
          const isSelf = message.senderId === selfId;

          return (
            <article
              key={message.id}
              className={`flex ${isSelf ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[85%] rounded-[24px] px-4 py-3 ${
                  isSelf
                    ? "bg-gradient-to-br from-[#6c63ff] to-[#ff9966] text-white"
                    : "bg-[#f1f5f9] text-[#0f172a]"
                }`}
              >
                <div className="flex items-center gap-3 text-xs uppercase tracking-[0.22em]">
                  <span>{isSelf ? "You" : message.senderName}</span>
                  <span className={isSelf ? "text-white/70" : "text-[#94a3b8]"}>
                    {formatTime(message.sentAt)}
                  </span>
                </div>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-6">{message.text}</p>
              </div>
            </article>
          );
        })}
      </div>

      <form className="border-t border-black/6 px-5 py-4" onSubmit={handleSubmit}>
        <label className="block">
          <span className="sr-only">Message</span>
          <textarea
            rows={3}
            maxLength={MAX_CHAT_LENGTH}
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            onKeyDown={handleComposerKeyDown}
            placeholder={`Message ${activeConnection.displayName}`}
            className="w-full resize-none rounded-[22px] border border-black/8 bg-[#f8fafc] px-4 py-3 text-sm text-[#0f172a] outline-none transition focus:border-[#94a3b8]"
          />
        </label>
        <div className="mt-3 flex items-center justify-between gap-3">
          <p className="text-xs uppercase tracking-[0.2em] text-[#94a3b8]">
            Press Enter to send, Shift+Enter for a new line
          </p>
          <button
            type="submit"
            disabled={isSending || !draft.trim()}
            className="rounded-full bg-[#1e293b] px-4 py-2 text-sm font-semibold text-white transition disabled:cursor-not-allowed disabled:opacity-40"
          >
            {isSending ? "Sending..." : "Send"}
          </button>
        </div>
      </form>
    </section>
  );
}
