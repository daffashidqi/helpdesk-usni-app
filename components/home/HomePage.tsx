"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import { Search, ChevronDown, ChevronUp } from "lucide-react";
import Button from "@/components/ui/button/Button";
import LinkButton from "@/components/ui/button/LinkButton";
import Input from "@/components/form/input/InputField";
import { Footer } from "@/components/common/Footer";
import { ParticlesBackground } from "@/components/home/ParticlesBackground";
import { apiClient } from "@/lib/api-client";
import { useSystemSettings, logoUrl } from "@/lib/hooks/use-settings";

interface PublicFaqItem {
  id: string;
  title: string;
  content: string;
}

export function HomePage() {
  const { data: settings } = useSystemSettings();
  const customLogo = logoUrl(settings?.logoPath);

  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  const { data, isLoading } = useQuery({
    queryKey: ["public-faq", debouncedSearch],
    queryFn: () =>
      apiClient.get<{ items: PublicFaqItem[] }>(
        `/public/faq?limit=5${debouncedSearch ? `&search=${encodeURIComponent(debouncedSearch)}` : ""}`,
        { skipAuth: true }
      ),
  });

  const items = data?.items ?? [];

  return (
    <div className="relative flex min-h-screen flex-col bg-white dark:bg-gray-900">
      <ParticlesBackground />
      <header className="relative z-10 flex items-center justify-between border-b border-gray-200 px-6 py-4 dark:border-gray-800">
        <Link href="/" className="flex items-center gap-2">
          {customLogo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={customLogo} alt="USNI Helpdesk" className="size-8 object-contain" />
          ) : (
            <Image src="/images/logo/logo-icon.svg" alt="USNI Helpdesk" width={32} height={32} />
          )}
          <span className="font-semibold text-gray-800 dark:text-white/90">USNI Helpdesk</span>
        </Link>
        <Link href="/login">
          <Button size="sm" type="button">
            Login
          </Button>
        </Link>
      </header>

      <main className="relative z-10 mx-auto flex w-full max-w-2xl flex-1 flex-col items-center gap-6 px-6 py-16 text-center">
        <h1 className="text-3xl font-bold text-gray-800 dark:text-white/90 sm:text-4xl">
          Selamat Datang di Layanan Helpdesk USNI
        </h1>

        <div className="relative w-full">
          <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-gray-400" />
          <Input
            placeholder="Cari solusi masalahmu di sini..."
            className="pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex flex-col items-center gap-2">
          <p className="text-sm text-gray-500 dark:text-gray-400">Tidak menemukan solusi untuk masalahmu?</p>
          <LinkButton href="/login?redirect=/tickets/new" size="sm">
            Buat Tiket
          </LinkButton>
        </div>

        <div className="w-full text-left">
          <h2 className="mb-3 text-center text-sm font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
            FAQ
          </h2>
          {isLoading ? (
            <p className="text-center text-sm text-gray-400">Memuat...</p>
          ) : items.length === 0 ? (
            <p className="text-center text-sm text-gray-400">
              {debouncedSearch ? "Tidak ada FAQ yang cocok." : "Belum ada artikel FAQ."}
            </p>
          ) : (
            <div className="flex flex-col gap-2">
              {items.map((item) => {
                const isOpen = expandedId === item.id;
                return (
                  <div key={item.id} className="rounded-lg border border-gray-200 dark:border-gray-800">
                    <button
                      type="button"
                      onClick={() => setExpandedId(isOpen ? null : item.id)}
                      className="flex w-full items-center justify-between px-4 py-3 text-left text-sm font-medium text-gray-800 hover:bg-gray-50 dark:text-white/90 dark:hover:bg-white/5"
                    >
                      {item.title}
                      {isOpen ? (
                        <ChevronUp className="size-4 shrink-0 text-gray-400" />
                      ) : (
                        <ChevronDown className="size-4 shrink-0 text-gray-400" />
                      )}
                    </button>
                    {isOpen && (
                      <p className="whitespace-pre-wrap border-t border-gray-100 px-4 py-3 text-left text-sm text-gray-600 dark:border-gray-800 dark:text-gray-300">
                        {item.content}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      <div className="relative z-10">
        <Footer />
      </div>
    </div>
  );
}
