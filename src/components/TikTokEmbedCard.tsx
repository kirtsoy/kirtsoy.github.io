'use client';

import React, { useEffect, useRef } from 'react';
import { TikTokEmbedBlockData } from '@/types/profile';
import { sanitizeHandle } from '@/lib/url';
import { BrandIcon } from './BrandIcons';
import { ExternalLink } from 'lucide-react';

interface TikTokEmbedCardProps {
  block: TikTokEmbedBlockData;
}

declare global {
  interface Window {
    tiktokEmbed?: {
      lib?: {
        render?: (elements?: HTMLElement[]) => void;
      };
    };
  }
}

export const TikTokEmbedCard: React.FC<TikTokEmbedCardProps> = ({ block }) => {
  const username = sanitizeHandle(block.username);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!username) return;

    const existingScript = document.querySelector<HTMLScriptElement>(
      'script[src="https://www.tiktok.com/embed.js"]'
    );

    if (existingScript) {
      if (window.tiktokEmbed?.lib?.render && containerRef.current) {
        const blockquotes = Array.from(
          containerRef.current.querySelectorAll('blockquote.tiktok-embed')
        ) as HTMLElement[];
        if (blockquotes.length > 0) {
          window.tiktokEmbed.lib.render(blockquotes);
        }
      }
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://www.tiktok.com/embed.js';
    script.async = true;
    document.body.appendChild(script);
  }, [username]);

  if (!username) return null;

  const profileUrl = `https://www.tiktok.com/@${username}`;

  return (
    <div className="w-full flex flex-col gap-2.5 rounded-[16px] overflow-hidden bg-black/50 border border-white/10 shadow-lg p-2.5">
      {/* Фирменная шапка TikTok */}
      <div className="flex items-center justify-between px-1.5">
        <div className="flex items-center gap-2.5">
          <div className="w-7 h-7 rounded-full bg-black border border-white/20 flex items-center justify-center text-white shadow-sm">
            <BrandIcon platform="tiktok" mode="colored" className="w-3.5 h-3.5" />
          </div>
          <div className="text-left">
            <div className="text-xs font-semibold text-white leading-tight">
              {block.title || 'TikTok'}
            </div>
            <div className="text-[11px] text-neutral-400">@{username}</div>
          </div>
        </div>

        <a
          href={profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-[11px] font-medium px-2.5 py-1 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
        >
          Открыть <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      {/* Официальный Creator Embed */}
      <div
        ref={containerRef}
        className="w-full rounded-[12px] overflow-hidden bg-white text-black flex justify-center"
      >
        <blockquote
          className="tiktok-embed"
          cite={profileUrl}
          data-unique-id={username}
          data-embed-type="creator"
          style={{ maxWidth: '100%', minWidth: '280px', margin: 0 }}
        >
          <section>
            <a target="_blank" rel="noopener noreferrer" href={profileUrl}>
              @{username}
            </a>
          </section>
        </blockquote>
      </div>
    </div>
  );
};
