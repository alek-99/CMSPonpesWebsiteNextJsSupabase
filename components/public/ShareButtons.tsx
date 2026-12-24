
"use client";

import { useState } from "react";
import {
  Copy,
  Check,
  Share2,
  MessageCircle,
  Send,
  X,
} from "lucide-react";

import { FaFacebookF } from "react-icons/fa";

type Props = {
  title: string;
  description?: string | null;
  url: string;
};

export default function ShareButtons({
  title,
  description,
  url,
}: Props) {
  const [copied, setCopied] = useState(false);

  const shareText = description
    ? `${title}\n\n${description}\n\n${url}`
    : `${title}\n\n${url}`;

  const encodedUrl = encodeURIComponent(url);
  const encodedText = encodeURIComponent(shareText);

  const platforms = [
    {
      name: "WhatsApp",
      href: `https://api.whatsapp.com/send?text=${encodedText}`,
      icon: MessageCircle,
      color: "hover:bg-[#25D366] hover:border-[#25D366]",
    },
    {
      name: "Facebook",
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
      icon: FaFacebookF,
      color: "hover:bg-[#1877F2] hover:border-[#1877F2]",
    },
    {
      name: "X",
      href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodedUrl}`,
      icon: X,
      color: "hover:bg-black hover:border-black",
    },
    {
      name: "Telegram",
      href: `https://t.me/share/url?url=${encodedUrl}&text=${encodeURIComponent(title)}`,
      icon: Send,
      color: "hover:bg-[#229ED9] hover:border-[#229ED9]",
    },
  ];

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);

      window.setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      window.prompt("Salin link artikel berikut:", url);
    }
  }

  async function nativeShare() {
    if (!navigator.share) return;

    try {
      await navigator.share({
        title,
        text: description || title,
        url,
      });
    } catch (error) {
      if (error instanceof Error && error.name !== "AbortError") {
        console.error("Gagal membagikan artikel:", error);
      }
    }
  }

  return (
    <div className="border-y border-black/10 py-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <Share2 size={16} className="text-[#D94326]" />

            <p className="text-[10px] font-black uppercase tracking-[0.2em]">
              Bagikan Artikel
            </p>
          </div>

          <p className="mt-2 text-xs text-black/45">
            Sebarkan informasi Mansyaul Huda kepada orang lain.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {platforms.map((platform) => {
            const Icon = platform.icon;

            return (
              <a
                key={platform.name}
                href={platform.href}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Bagikan ke ${platform.name}`}
                title={`Bagikan ke ${platform.name}`}
                className={`flex h-10 items-center gap-2 border border-black/10 px-3 text-xs font-bold transition hover:text-white ${platform.color}`}
              >
                <Icon size={15} />
                <span>{platform.name}</span>
              </a>
            );
          })}

          <button
            type="button"
            onClick={copyLink}
            className="flex h-10 items-center gap-2 border border-black/10 px-3 text-xs font-bold transition hover:border-[#D94326] hover:bg-[#D94326] hover:text-white"
            aria-label="Salin link artikel"
          >
            {copied ? <Check size={15} /> : <Copy size={15} />}
            <span>{copied ? "Tersalin" : "Salin Link"}</span>
          </button>

          {typeof navigator !== "undefined" &&
            typeof navigator.share === "function" && (
              <button
                type="button"
                onClick={nativeShare}
                className="flex h-10 items-center gap-2 border border-[#D94326] bg-[#D94326] px-3 text-xs font-bold text-white transition hover:bg-[#B8321B]"
              >
                <Share2 size={15} />
                <span>Share</span>
              </button>
            )}
        </div>
      </div>
    </div>
  );
}
