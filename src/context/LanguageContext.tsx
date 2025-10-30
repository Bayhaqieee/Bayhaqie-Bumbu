"use client";

import React, { createContext, useContext, useState, ReactNode } from "react";
import { content } from "@/lib/data";

type Language = "en" | "id";

interface LanguageContextType {
  lang: Language;
  toggleLanguage: () => void;
  t: typeof content.en;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  // Changed default from "en" to "id"
  const [lang, setLang] = useState<Language>("id");

  const toggleLanguage = () => {
    setLang((prev) => (prev === "en" ? "id" : "en"));
  };

  return (
    <LanguageContext.Provider value={{ lang, toggleLanguage, t: content[lang] }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}