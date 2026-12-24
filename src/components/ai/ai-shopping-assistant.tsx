"use client";

import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
  type KeyboardEvent,
} from "react";

import Link from "next/link";

import {
  ArrowUpRight,
  Bot,
  Check,
  LockKeyhole,
  MessageCircle,
  RefreshCw,
  Send,
  ShoppingBag,
  Sparkles,
  X,
} from "lucide-react";

import { authClient } from "@/lib/auth-client";

/* -------------------------------------------------------
   TYPES
------------------------------------------------------- */

interface AIProduct {
  id: string;
  title: string;
  description: string | null;
  price: number;
  currency: string;
  condition: string | null;
  categoryName: string | null;
  location: string | null;
  availability: "AVAILABLE";
  sellerName: string | null;
  imageUrl: string | null;
  productUrl: string;
  isFeatured: boolean;
}

interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  products?: AIProduct[];
  isWelcome?: boolean;
}

interface ChatApiResponse {
  success: boolean;
  message?: string;
  code?: string;
  reply?: string;
  recommendedProducts?: AIProduct[];
  usage?: {
    isAuthenticated: boolean;
    freeMessages: number | null;
    usedMessages: number | null;
    remainingMessages: number | null;
    requiresAuth: boolean;
  };
}

/* -------------------------------------------------------
   SUGGESTED PROMPTS
------------------------------------------------------- */

const SUGGESTED_PROMPTS = [
  {
    label: "Find a laptop",
    message: "Help me find a good laptop on ReLoop.",
  },
  {
    label: "Budget shopping",
    message: "Show me products within a low budget.",
  },
  {
    label: "Compare products",
    message: "Help me compare available products.",
  },
  {
    label: "প্রোডাক্ট খুঁজে দাও",
    message: "আমার বাজেট অনুযায়ী কিছু ভালো প্রোডাক্ট খুঁজে দাও।",
  },
];

/* -------------------------------------------------------
   INITIAL MESSAGE
------------------------------------------------------- */

const INITIAL_MESSAGE: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Hey! I'm Loop, your ReLoop AI Shopping Assistant. ✨\n\nI can help you discover real products, compare prices, explore categories and find better deals from ReLoop.\n\nWhat are you looking for today?",
  isWelcome: true,
};

/* -------------------------------------------------------
   PRICE FORMATTER
------------------------------------------------------- */

function formatPrice(price: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-BD", {
      style: "currency",
      currency: currency || "BDT",
      maximumFractionDigits: 0,
    }).format(price);
  } catch {
    return `${currency || "BDT"} ${price.toLocaleString("en-BD")}`;
  }
}

/* -------------------------------------------------------
   MESSAGE TEXT
------------------------------------------------------- */

function MessageText({ content }: { content: string }) {
  const parts = content.split(/(\[[^\]]+\]\(\/products\/[^)\s]+\))/g);

  return (
    <p className="whitespace-pre-wrap break-words text-sm leading-6">
      {parts.map((part, index) => {
        const match = part.match(/^\[([^\]]+)\]\((\/products\/[^)\s]+)\)$/);

        if (match) {
          return (
            <Link
              key={`${match[2]}-${index}`}
              href={match[2]}
              className="font-semibold text-[#172B3A] underline decoration-[#D7F36B] decoration-2 underline-offset-4 transition hover:text-[#536A24]"
            >
              {match[1]}
            </Link>
          );
        }

        return <span key={index}>{part}</span>;
      })}
    </p>
  );
}

/* -------------------------------------------------------
   PRODUCT RECOMMENDATION CARD
------------------------------------------------------- */

function ProductRecommendation({ product }: { product: AIProduct }) {
  return (
    <Link
      href={product.productUrl}
      className="group mt-3 flex overflow-hidden rounded-2xl border border-[#172B3A]/10 bg-white transition duration-300 hover:-translate-y-0.5 hover:border-[#172B3A]/25 hover:shadow-md"
    >
      <div className="flex h-[104px] w-[104px] shrink-0 items-center justify-center bg-[#F1F0E8]">
        {product.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={product.imageUrl}
            alt={product.title}
            className="h-full w-full object-cover"
          />
        ) : (
          <ShoppingBag
            size={30}
            strokeWidth={1.5}
            className="text-[#172B3A]/45"
          />
        )}
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-center p-3">
        <div className="flex items-start justify-between gap-2">
          <p className="line-clamp-2 text-sm font-bold leading-5 text-[#172B3A]">
            {product.title}
          </p>

          <ArrowUpRight
            size={16}
            className="shrink-0 text-[#172B3A]/50 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
          />
        </div>

        <p className="mt-1.5 font-heading text-sm font-bold text-[#172B3A]">
          {formatPrice(product.price, product.currency)}
        </p>

        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          {product.condition && (
            <span className="rounded-full bg-[#D7F36B]/55 px-2 py-0.5 text-[9px] font-bold uppercase tracking-wide text-[#172B3A]">
              {product.condition}
            </span>
          )}

          {product.categoryName && (
            <span className="truncate text-[10px] text-[#64717A]">
              {product.categoryName}
            </span>
          )}
        </div>

        {product.location && (
          <p className="mt-1 truncate text-[10px] text-[#64717A]">
            {product.location}
          </p>
        )}
      </div>
    </Link>
  );
}

/* -------------------------------------------------------
   TYPING INDICATOR
------------------------------------------------------- */

function TypingIndicator() {
  return (
    <div className="flex items-center gap-2">
      <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#D7F36B] text-[#172B3A]">
        <Sparkles size={15} />
      </div>

      <div className="flex items-center gap-1 rounded-2xl rounded-tl-sm bg-white px-4 py-3 shadow-sm">
        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#172B3A]/45 [animation-delay:-0.25s]" />

        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#172B3A]/45 [animation-delay:-0.12s]" />

        <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-[#172B3A]/45" />
      </div>
    </div>
  );
}

/* -------------------------------------------------------
   AI SHOPPING ASSISTANT
------------------------------------------------------- */

export default function AIShoppingAssistant() {
  const { data: session } = authClient.useSession();

  const [isOpen, setIsOpen] = useState(false);

  const [message, setMessage] = useState("");

  const [isLoading, setIsLoading] = useState(false);

  const [limitReached, setLimitReached] = useState(false);

  const [guestRemaining, setGuestRemaining] = useState<number | null>(null);

  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);

  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const isAuthenticated = Boolean(session?.user);

  /* -----------------------------------------------
     AUTHENTICATION STATE UPDATE
  ----------------------------------------------- */

  useEffect(() => {
    if (isAuthenticated) {
      setLimitReached(false);
      setGuestRemaining(null);
    }
  }, [isAuthenticated]);

  /* -----------------------------------------------
     AUTO SCROLL
  ----------------------------------------------- */

  useEffect(() => {
    if (!isOpen) return;

    scrollContainerRef.current?.scrollTo({
      top: scrollContainerRef.current.scrollHeight,
      behavior: "smooth",
    });
  }, [messages, isLoading, isOpen]);

  /* -----------------------------------------------
     AUTO FOCUS
  ----------------------------------------------- */

  useEffect(() => {
    if (!isOpen) return;

    const timeout = window.setTimeout(() => {
      textareaRef.current?.focus();
    }, 180);

    return () => window.clearTimeout(timeout);
  }, [isOpen]);

  /* -----------------------------------------------
     SEND MESSAGE
  ----------------------------------------------- */

  async function sendMessage(text: string = message) {
    const normalizedMessage = text.trim();

    if (!normalizedMessage || isLoading || limitReached) {
      return;
    }

    const previousMessages = messages.filter((item) => !item.isWelcome);

    const history = previousMessages.map((item) => ({
      role: item.role === "assistant" ? "model" : "user",
      content: item.content,
    }));

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: normalizedMessage,
    };

    setMessages((current) => [...current, userMessage]);

    setMessage("");

    setIsLoading(true);

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: normalizedMessage,
          history,
        }),
      });

      const result = (await response.json()) as ChatApiResponse;

      /* -------------------------------------------
         GUEST LIMIT REACHED
      ------------------------------------------- */

      if (response.status === 403 && result.code === "GUEST_LIMIT_REACHED") {
        setGuestRemaining(0);

        setLimitReached(true);

        setMessages((current) => [
          ...current,
          {
            id: `limit-${Date.now()}`,
            role: "assistant",
            content:
              "You've used your free preview messages. Create an account or log in to continue exploring ReLoop with me.",
          },
        ]);

        return;
      }

      /* -------------------------------------------
         API ERROR
      ------------------------------------------- */

      if (!response.ok || !result.success || !result.reply) {
        throw new Error(result.message || "Unable to get an AI response.");
      }

      /* -------------------------------------------
         UPDATE GUEST USAGE
      ------------------------------------------- */

      if (
        !isAuthenticated &&
        typeof result.usage?.remainingMessages === "number"
      ) {
        const remaining = result.usage.remainingMessages;

        setGuestRemaining(remaining);

        if (remaining <= 0) {
          setLimitReached(true);
        }
      }

      /* -------------------------------------------
         ADD ASSISTANT RESPONSE
      ------------------------------------------- */

      setMessages((current) => [
        ...current,
        {
          id: `assistant-${Date.now()}`,
          role: "assistant",
          content: result.reply!,
          products: result.recommendedProducts || [],
        },
      ]);
    } catch (error) {
      console.error("ReLoop AI chat error:", error);

      setMessages((current) => [
        ...current,
        {
          id: `error-${Date.now()}`,
          role: "assistant",
          content:
            error instanceof Error
              ? error.message
              : "Something went wrong. Please try again.",
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  }

  /* -----------------------------------------------
     FORM SUBMIT
  ----------------------------------------------- */

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    void sendMessage();
  }

  /* -----------------------------------------------
     KEYBOARD HANDLER
  ----------------------------------------------- */

  function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();

      void sendMessage();
    }
  }

  /* -----------------------------------------------
     START NEW CHAT
  ----------------------------------------------- */

  function startNewChat() {
    setMessages([INITIAL_MESSAGE]);

    setMessage("");

    setLimitReached(!isAuthenticated && guestRemaining === 0);
  }

  /* ===================================================
     UI
  =================================================== */

  return (
    <>
      {/* ===============================================
          FLOATING AI LAUNCHER

          Visible on every application page.
      =============================================== */}

      {!isOpen && (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label="Open ReLoop AI Shopping Assistant"
          title="Chat with ReLoop AI Shopping Assistant"
          className="group fixed bottom-5 right-4 z-[90] flex items-center gap-3 rounded-full border-2 border-white bg-[#172B3A] py-2 pl-2 pr-4 text-left shadow-[0_12px_40px_rgba(23,43,58,0.30)] transition duration-300 hover:-translate-y-1 hover:scale-[1.02] hover:shadow-[0_18px_48px_rgba(23,43,58,0.38)] sm:bottom-7 sm:right-7 sm:pr-5"
        >
          <span className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#D7F36B] text-[#172B3A] transition duration-300 group-hover:rotate-6">
            <Sparkles size={23} strokeWidth={2.1} />

            <span className="absolute -right-0.5 -top-0.5 h-3 w-3 rounded-full border-2 border-[#172B3A] bg-white" />
          </span>

          <span className="flex flex-col">
            <span className="flex items-center gap-2 text-sm font-extrabold tracking-tight text-white">
              Ask ReLoop AI
              <span className="rounded-md bg-[#D7F36B] px-1.5 py-0.5 text-[8px] font-black uppercase tracking-wider text-[#172B3A]">
                AI
              </span>
            </span>

            <span className="mt-0.5 text-[10px] font-medium text-white/65">
              Your AI shopping assistant
            </span>
          </span>

          <span className="ml-1 flex h-7 w-7 items-center justify-center rounded-full bg-white/10 text-white/70 transition group-hover:translate-x-0.5 group-hover:bg-white/20 group-hover:text-[#D7F36B]">
            <MessageCircle size={15} />
          </span>
        </button>
      )}

      {/* ===============================================
          CHAT WINDOW
      =============================================== */}

      {isOpen && (
        <section
          aria-label="ReLoop AI Shopping Assistant"
          className="fixed bottom-3 right-3 z-[100] flex h-[min(720px,calc(100dvh-2rem))] w-[calc(100vw-1.5rem)] flex-col overflow-hidden rounded-[26px] border border-[#172B3A]/10 bg-[#F6F4EE] shadow-[0_24px_90px_rgba(23,43,58,0.30)] sm:bottom-7 sm:right-7 sm:h-[min(720px,calc(100dvh-4rem))] sm:w-[420px]"
        >
          {/* -------------------------------------------
              HEADER
          ------------------------------------------- */}

          <div className="relative shrink-0 overflow-hidden bg-[#172B3A] px-5 pb-4 pt-5 text-white">
            <div className="pointer-events-none absolute -right-12 -top-20 h-48 w-48 rounded-full border-[26px] border-white/[0.04]" />

            <div className="pointer-events-none absolute -bottom-16 right-20 h-32 w-32 rounded-full bg-[#D7F36B]/10 blur-2xl" />

            <div className="relative flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#D7F36B] text-[#172B3A] shadow-lg shadow-black/10">
                  <Sparkles size={25} strokeWidth={2} />
                </div>

                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-heading text-xl font-extrabold tracking-tight text-white">
                      ReLoop AI
                    </h2>

                    <span className="rounded-full border border-[#D7F36B]/35 bg-[#D7F36B]/10 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.13em] text-[#D7F36B]">
                      AI Assistant
                    </span>
                  </div>

                  <p className="mt-1 text-[10px] font-medium leading-4 text-white/65">
                    Your personal AI shopping companion
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-1">
                <button
                  type="button"
                  onClick={startNewChat}
                  aria-label="Start a new chat"
                  title="New chat"
                  className="flex h-9 w-9 items-center justify-center rounded-full text-white/75 transition hover:bg-white/10 hover:text-white"
                >
                  <RefreshCw size={15} />
                </button>

                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close chat"
                  title="Close chat"
                  className="flex h-9 w-9 items-center justify-center rounded-full text-white/75 transition hover:bg-white/10 hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="relative mt-4 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#D7F36B] shadow-[0_0_9px_#D7F36B]" />

                <span className="text-[10px] font-semibold text-white/80">
                  Connected to ReLoop marketplace
                </span>
              </div>

              {!isAuthenticated && (
                <span className="rounded-full bg-[#D7F36B]/15 px-2.5 py-1.5 text-[10px] font-bold text-[#D7F36B]">
                  {guestRemaining === null
                    ? "2 free messages"
                    : `${guestRemaining} free ${
                        guestRemaining === 1 ? "message" : "messages"
                      } left`}
                </span>
              )}

              {isAuthenticated && (
                <span className="inline-flex items-center gap-1 rounded-full bg-[#D7F36B]/15 px-2.5 py-1.5 text-[10px] font-bold text-[#D7F36B]">
                  <Check size={11} />
                  Full access
                </span>
              )}
            </div>
          </div>

          {/* -------------------------------------------
              CHAT MESSAGES
          ------------------------------------------- */}

          <div
            ref={scrollContainerRef}
            aria-live="polite"
            aria-relevant="additions"
            className="flex-1 space-y-5 overflow-y-auto px-4 py-5 sm:px-5"
          >
            <div className="text-center">
              <span className="rounded-full bg-[#172B3A]/[0.06] px-3 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-[#64717A]">
                AI-powered product discovery
              </span>
            </div>

            {messages.map((item) => (
              <div
                key={item.id}
                className={`flex gap-2.5 ${
                  item.role === "user" ? "justify-end" : "justify-start"
                }`}
              >
                {item.role === "assistant" && (
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#D7F36B] text-[#172B3A]">
                    <Sparkles size={16} />
                  </div>
                )}

                <div
                  className={`max-w-[86%] ${
                    item.role === "user" ? "order-first" : ""
                  }`}
                >
                  <div
                    className={`rounded-2xl px-4 py-3 shadow-sm ${
                      item.role === "user"
                        ? "rounded-tr-sm bg-[#172B3A] text-white"
                        : "rounded-tl-sm border border-[#172B3A]/[0.06] bg-white text-[#172B3A]"
                    }`}
                  >
                    <MessageText content={item.content} />
                  </div>

                  {item.products?.map((product) => (
                    <ProductRecommendation key={product.id} product={product} />
                  ))}

                  <p
                    className={`mt-1.5 px-1 text-[9px] text-[#64717A]/75 ${
                      item.role === "user" ? "text-right" : ""
                    }`}
                  >
                    {item.role === "user" ? "You" : "ReLoop AI Assistant"}
                  </p>
                </div>

                {item.role === "user" && (
                  <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#172B3A] text-[#D7F36B]">
                    <span className="text-[10px] font-bold">YOU</span>
                  </div>
                )}
              </div>
            ))}

            {isLoading && <TypingIndicator />}

            {/* -----------------------------------------
                LOGIN PROMPT
            ----------------------------------------- */}

            {limitReached && (
              <div className="rounded-2xl border border-[#E47B5D]/25 bg-white p-4">
                <div className="flex items-center gap-2 text-[#172B3A]">
                  <LockKeyhole size={17} />

                  <p className="text-sm font-bold">
                    Your free preview is complete
                  </p>
                </div>

                <p className="mt-2 text-xs leading-5 text-[#64717A]">
                  Create a ReLoop account or log in to continue chatting with
                  your AI shopping assistant.
                </p>

                <div className="mt-4 grid grid-cols-2 gap-2">
                  <Link
                    href="/login"
                    className="rounded-xl border border-[#172B3A]/15 px-3 py-2.5 text-center text-xs font-bold text-[#172B3A] transition hover:bg-[#172B3A]/5"
                  >
                    Log in
                  </Link>

                  <Link
                    href="/register"
                    className="rounded-xl bg-[#D7F36B] px-3 py-2.5 text-center text-xs font-bold text-[#172B3A] transition hover:bg-[#c9e75c]"
                  >
                    Create account
                  </Link>
                </div>
              </div>
            )}

            {/* -----------------------------------------
                SUGGESTED PROMPTS
            ----------------------------------------- */}

            {messages.length === 1 && !isLoading && (
              <div className="pt-1">
                <p className="mb-2 px-1 text-[10px] font-bold uppercase tracking-[0.13em] text-[#64717A]">
                  What can I help you find?
                </p>

                <div className="flex flex-wrap gap-2">
                  {SUGGESTED_PROMPTS.map((prompt) => (
                    <button
                      key={prompt.label}
                      type="button"
                      onClick={() => void sendMessage(prompt.message)}
                      className="rounded-full border border-[#172B3A]/10 bg-white px-3 py-2 text-left text-[11px] font-semibold text-[#172B3A] transition hover:border-[#172B3A]/30 hover:bg-[#D7F36B]/25"
                    >
                      {prompt.label}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* -------------------------------------------
              MESSAGE INPUT
          ------------------------------------------- */}

          <div className="shrink-0 border-t border-[#172B3A]/10 bg-white px-4 pb-4 pt-3 sm:px-5">
            <form onSubmit={handleSubmit}>
              <div className="flex items-end gap-2 rounded-2xl border border-[#172B3A]/15 bg-[#F6F4EE] p-2 transition focus-within:border-[#172B3A]/40 focus-within:ring-2 focus-within:ring-[#D7F36B]/50">
                <textarea
                  ref={textareaRef}
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask your AI shopping assistant..."
                  rows={1}
                  maxLength={2000}
                  disabled={isLoading || limitReached}
                  className="max-h-28 min-h-[38px] flex-1 resize-none bg-transparent px-2 py-2 text-sm leading-5 text-[#172B3A] outline-none placeholder:text-[#64717A]/70 disabled:opacity-50"
                />

                <button
                  type="submit"
                  disabled={!message.trim() || isLoading || limitReached}
                  aria-label="Send message"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#172B3A] text-[#D7F36B] transition hover:bg-[#294557] disabled:cursor-not-allowed disabled:opacity-35"
                >
                  <Send size={16} />
                </button>
              </div>
            </form>

            <div className="mt-2 flex items-center justify-between gap-2 px-1">
              <p className="text-[9px] font-medium text-[#64717A]">
                <Sparkles
                  size={10}
                  className="mr-1 inline-block text-[#A6B94B]"
                />
                ReLoop AI · Powered by Gemini
              </p>

              <p className="text-[9px] text-[#64717A]/75">
                Enter to send · Shift + Enter for new line
              </p>
            </div>
          </div>
        </section>
      )}
    </>
  );
}
