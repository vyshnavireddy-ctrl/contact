"use client";

import { useCallback, useEffect, useState } from "react";
import { Navbar } from "./Navbar";
import { HeroSection } from "./HeroSection";
import { QuickActionsSection } from "./QuickActionsSection";
import { DirectoryAndPhonesSection } from "./DirectoryAndPhonesSection";
import { ContactFormSection, PublicConfigData } from "./ContactFormSection";
import { CompanyLocationSection } from "./CompanyLocationSection";
import { SocialMediaSection } from "./SocialMediaSection";
import { FaqSection } from "./FaqSection";
import { Footer } from "./Footer";

export function ContactPlatformClient() {
  const [selectedCategory, setSelectedCategory] = useState("General Enquiry");
  const [subject, setSubject] = useState("");
  const [config, setConfig] = useState<PublicConfigData | null>(null);

  const loadConfig = useCallback(async () => {
    try {
      const res = await fetch("/api/public/config", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as PublicConfigData;
        setConfig(data);
      }
    } catch {
      // fallback handled inside ContactFormSection
    }
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/public/config", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: PublicConfigData | null) => {
        if (active && data) setConfig(data);
      })
      .catch(() => {
        // fallback handled inside ContactFormSection
      });
    return () => {
      active = false;
    };
  }, []);

  const scrollToFormWithCategory = (category: string, prefix = "") => {
    setSelectedCategory(category);
    if (prefix) {
      setSubject((prev) => (prev.startsWith(prefix) ? prev : `${prefix}${prev}`));
    }
    const el = document.getElementById("contact-form");
    el?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#050505]">
      <Navbar />
      <main className="flex-1">
        <HeroSection
          onStartProject={() =>
            scrollToFormWithCategory("Website Development")
          }
        />
        <QuickActionsSection
          bookingUrl={config?.bookingUrl || ""}
          onSelectFormAction={(cat, prefix) =>
            scrollToFormWithCategory(cat, prefix || "")
          }
        />
        <DirectoryAndPhonesSection />
        <ContactFormSection
          selectedCategory={selectedCategory}
          subject={subject}
          onSubjectChange={setSubject}
          onCategoryChange={setSelectedCategory}
          config={config}
          onRefreshConfig={loadConfig}
        />
        <CompanyLocationSection />
        <SocialMediaSection />
        <FaqSection />
      </main>
      <Footer />
    </div>
  );
}
