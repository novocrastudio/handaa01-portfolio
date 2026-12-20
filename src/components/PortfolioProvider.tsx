"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import {
  ContactMessage,
  GuestbookComment,
  PortfolioData,
} from "@/types/portfolio";
import {
  DEFAULT_COMMENTS,
  DEFAULT_MESSAGES,
  DEFAULT_PORTFOLIO_DATA,
} from "@/data/defaultData";
import {
  addComment,
  addMessage,
  CMS_UPDATED_EVENT,
  deleteComment,
  deleteMessage,
  loadComments,
  loadMessages,
  loadPortfolioData,
  resetPortfolioData,
  savePortfolioData,
  toggleMessageRead,
} from "@/lib/storage";

interface PortfolioContextValue {
  data: PortfolioData;
  comments: GuestbookComment[];
  messages: ContactMessage[];
  hydrated: boolean;
  updateData: (next: PortfolioData) => void;
  resetData: () => void;
  submitComment: (entry: Omit<GuestbookComment, "id" | "createdAt">) => void;
  removeComment: (id: string) => void;
  submitMessage: (
    entry: Omit<ContactMessage, "id" | "createdAt" | "read">
  ) => void;
  markMessageRead: (id: string) => void;
  removeMessage: (id: string) => void;
}

const PortfolioContext = createContext<PortfolioContextValue | null>(null);

export function PortfolioProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<PortfolioData>(DEFAULT_PORTFOLIO_DATA);
  const [comments, setComments] =
    useState<GuestbookComment[]>(DEFAULT_COMMENTS);
  const [messages, setMessages] = useState<ContactMessage[]>(DEFAULT_MESSAGES);
  const [hydrated, setHydrated] = useState(false);

  const syncFromStorage = useCallback(() => {
    setData(loadPortfolioData());
    setComments(loadComments());
    setMessages(loadMessages());
    setHydrated(true);
  }, []);

  useEffect(() => {
    syncFromStorage();
    const onCustom = () => syncFromStorage();
    const onStorage = () => syncFromStorage();
    window.addEventListener(CMS_UPDATED_EVENT, onCustom);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(CMS_UPDATED_EVENT, onCustom);
      window.removeEventListener("storage", onStorage);
    };
  }, [syncFromStorage]);

  useEffect(() => {
    if (hydrated && data.site.browserTitle) {
      document.title = data.site.browserTitle;
    }
    if (hydrated && data.site.accentColor) {
      document.documentElement.style.setProperty(
        "--accent-primary",
        data.site.accentColor
      );
    }
  }, [hydrated, data.site.browserTitle, data.site.accentColor]);

  const updateData = useCallback((next: PortfolioData) => {
    setData(next);
    savePortfolioData(next);
  }, []);

  const resetData = useCallback(() => {
    const fresh = resetPortfolioData();
    setData(fresh);
  }, []);

  const submitComment = useCallback(
    (entry: Omit<GuestbookComment, "id" | "createdAt">) => {
      const updated = addComment(entry);
      setComments(updated);
    },
    []
  );

  const removeComment = useCallback((id: string) => {
    const updated = deleteComment(id);
    setComments(updated);
  }, []);

  const submitMessage = useCallback(
    (entry: Omit<ContactMessage, "id" | "createdAt" | "read">) => {
      const updated = addMessage(entry);
      setMessages(updated);
    },
    []
  );

  const markMessageRead = useCallback((id: string) => {
    const updated = toggleMessageRead(id);
    setMessages(updated);
  }, []);

  const removeMessage = useCallback((id: string) => {
    const updated = deleteMessage(id);
    setMessages(updated);
  }, []);

  return (
    <PortfolioContext.Provider
      value={{
        data,
        comments,
        messages,
        hydrated,
        updateData,
        resetData,
        submitComment,
        removeComment,
        submitMessage,
        markMessageRead,
        removeMessage,
      }}
    >
      {children}
    </PortfolioContext.Provider>
  );
}

export function usePortfolio() {
  const ctx = useContext(PortfolioContext);
  if (!ctx) {
    throw new Error("usePortfolio must be used inside PortfolioProvider");
  }
  return ctx;
}
