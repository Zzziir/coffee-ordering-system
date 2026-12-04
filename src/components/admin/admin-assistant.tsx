"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import {
  ArrowCounterClockwiseIcon,
  PaperPlaneRightIcon,
  SparkleIcon,
  XIcon,
} from "@phosphor-icons/react";
import { Sheet } from "@/components/sheet";
import { RichText } from "@/components/chat/rich-text";
import { TypingDots } from "@/components/chat/typing-dots";
import { clsx } from "@/lib/clsx";

type Msg = { role: "user" | "model"; text: string };

/** Logging an order has its own bar along the bottom and wants full focus. */
const HIDDEN_ON = "/admin/orders/new";

const SUGGESTIONS = [
  "How did this week compare to last week?",
  "Top 5 sellers in the last 30 days",
  "Which customers haven't come back lately?",
  "Any open franchise or event inquiries?",
];

/**
 * Ask Craffé for the back office: an owner or manager asks about sales,
 * customers, leads and the menu in plain words. It talks only to
 * /api/admin/chat, which re-checks the admin role on every question; this
 * component lives in the admin layout, so it is never sent to customers.
 *
 * The conversation lives as long as the back office tab, so it survives moving
 * between admin pages and is gone on sign-out or reload.
 */
export function AdminAssistant() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const compact = useCompactWhileScrolling();
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({
      top: scrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, open]);

  const replaceLast = (msg: Msg) =>
    setMessages((prev) => [...prev.slice(0, -1), msg]);

  const send = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || busy) return;
    setInput("");
    const history: Msg[] = [...messages, { role: "user", text: trimmed }];
    setMessages([...history, { role: "model", text: "" }]);
    setBusy(true);

    try {
      const res = await fetch("/api/admin/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history }),
      });
      const data = await res.json().catch(() => ({}));
      replaceLast({
        role: "model",
        text: res.ok
          ? data.reply || ""
          : data.error || "Sorry, I couldn't answer just now. Try again?",
      });
    } catch {
      replaceLast({ role: "model", text: "Lost the connection. Try again?" });
    } finally {
      setBusy(false);
      inputRef.current?.focus();
    }
  };

  return (
    <>
      {!pathname.startsWith(HIDDEN_ON) && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Ask about your shop"
          className={clsx(
            "pressable fixed bottom-[max(1.25rem,env(safe-area-inset-bottom))] right-4 z-30 inline-flex h-14 items-center rounded-full bg-ink px-4 text-paper shadow-[var(--shadow-pop)] transition-[padding] duration-300 ease-[var(--ease-out)] sm:right-5",
            !compact && "sm:pr-5",
          )}
        >
          <SparkleIcon size={22} weight="fill" aria-hidden />
          {/* While the page scrolls the label folds away, so the button covers
              as little as possible; it opens again once scrolling stops. */}
          <span
            aria-hidden
            className={clsx(
              "hidden overflow-hidden transition-[grid-template-columns,opacity] duration-300 ease-[var(--ease-out)] sm:grid",
              compact ? "grid-cols-[0fr] opacity-0" : "grid-cols-[1fr] opacity-100",
            )}
          >
            <span className="min-w-0 whitespace-nowrap pl-2 text-[15px] font-semibold">Ask about your shop</span>
          </span>
        </button>
      )}

      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        labelledBy="admin-assistant-title"
        placement="responsive"
        className="flex h-[88dvh] max-w-xl flex-col rounded-t-[var(--radius-xl)] bg-paper shadow-[var(--shadow-sheet)] sm:h-[min(680px,85dvh)] sm:rounded-[var(--radius-xl)]"
      >
        {/* Grabber: on a phone this is a sheet you can swipe away. */}
        <span
          aria-hidden
          className="mx-auto mt-3 block h-1.5 w-10 shrink-0 rounded-full bg-line-strong sm:hidden"
        />

        <header className="flex shrink-0 items-center gap-3 border-b border-line px-5 pb-3 pt-2 sm:pt-4">
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-coffee-tint text-coffee">
            <SparkleIcon size={20} weight="fill" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <h2
              id="admin-assistant-title"
              tabIndex={-1}
              data-autofocus
              className="text-[16px] font-semibold leading-tight text-ink outline-none"
            >
              Ask about your shop
            </h2>
            <p className="text-[13px] text-ink-soft">
              Answers from your sales, customers and menu
            </p>
          </div>
          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => setMessages([])}
              disabled={busy}
              aria-label="Start a new chat"
              className="pressable grid size-11 place-items-center rounded-full text-ink-soft hover:bg-paper-sunk disabled:opacity-40"
            >
              <ArrowCounterClockwiseIcon size={19} weight="bold" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setOpen(false)}
            aria-label="Close"
            className="pressable -mr-2 grid size-11 place-items-center rounded-full text-ink-soft hover:bg-paper-sunk"
          >
            <XIcon size={20} weight="bold" />
          </button>
        </header>

        <div
          ref={scrollRef}
          aria-live="polite"
          className="min-h-0 flex-1 space-y-3 overflow-y-auto overscroll-contain px-5 py-4"
        >
          {messages.length === 0 ? (
            <div className="flex h-full flex-col justify-center">
              <p className="text-[17px] font-semibold tracking-tight text-ink">
                What do you want to know?
              </p>
              <p className="mt-1 max-w-[44ch] text-[14px] leading-relaxed text-ink-soft">
                Ask about sales, best sellers, customers, inquiries, bazaars or
                the menu. I can read your numbers, not change them.
              </p>
              <div className="mt-5 flex flex-col items-start gap-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => send(s)}
                    className="pressable min-h-11 rounded-full border border-line-strong bg-paper-raised px-4 text-left text-[14px] font-medium text-ink"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((m, i) => (
              <div
                key={i}
                className={clsx(
                  "flex",
                  m.role === "user" ? "justify-end" : "justify-start",
                )}
              >
                <div
                  className={clsx(
                    "max-w-[88%] rounded-[var(--radius-md)] px-4 py-2.5 text-[15px] leading-relaxed",
                    m.role === "user"
                      ? "whitespace-pre-wrap rounded-br-md bg-ink text-paper"
                      : "rounded-bl-md border border-line bg-paper-raised text-ink",
                  )}
                >
                  {m.role === "user" ? (
                    m.text
                  ) : m.text ? (
                    <RichText text={m.text} />
                  ) : (
                    <TypingDots />
                  )}
                </div>
              </div>
            ))
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
          className="flex shrink-0 items-center gap-2 border-t border-line px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]"
        >
          <input
            ref={inputRef}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={1500}
            placeholder="Ask about sales, customers, the menu…"
            aria-label="Your question"
            className="h-12 min-w-0 flex-1 rounded-full border border-line bg-paper-raised px-4 text-[15px] text-ink outline-none transition-colors placeholder:text-ink-faint focus:border-coffee"
          />
          <button
            type="submit"
            disabled={!input.trim() || busy}
            aria-label="Send"
            className="pressable grid size-12 shrink-0 place-items-center rounded-full bg-ink text-paper transition-opacity disabled:opacity-40"
          >
            <PaperPlaneRightIcon size={20} weight="fill" />
          </button>
        </form>
      </Sheet>
    </>
  );
}

/** True while the page is scrolling, and for a moment after it stops. */
function useCompactWhileScrolling(settleMs = 700) {
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let isCompact = false;
    const onScroll = () => {
      if (!isCompact) {
        isCompact = true;
        setCompact(true);
      }
      clearTimeout(timer);
      timer = setTimeout(() => {
        isCompact = false;
        setCompact(false);
      }, settleMs);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
  }, [settleMs]);
  return compact;
}
