'use client';

import React, { useEffect, useState } from 'react';
import { TwitchLiveBlockData } from '@/types/profile';
import { sanitizeHandle } from '@/lib/url';
import { BrandIcon } from './BrandIcons';
import { ExternalLink, Radio } from 'lucide-react';

interface TwitchLiveCardProps {
  block: TwitchLiveBlockData;
}

export const TwitchLiveCard: React.FC<TwitchLiveCardProps> = ({ block }) => {
  const channel = sanitizeHandle(block.channel);
  const [isLive, setIsLive] = useState<boolean>(false);
  const [uptime, setUptime] = useState<string>('');
  const [checked, setChecked] = useState<boolean>(false);
  const [parentHost, setParentHost] = useState<string>('kirtsoy.github.io');

  useEffect(() => {
    if (typeof window !== 'undefined' && window.location.hostname) {
      setParentHost(window.location.hostname);
    }
  }, []);

  useEffect(() => {
    if (!channel) {
      setChecked(true);
      setIsLive(false);
      return;
    }

    const controller = new AbortController();

    const checkLive = async () => {
      try {
        const res = await fetch(`https://decapi.me/twitch/uptime/${encodeURIComponent(channel)}`, {
          signal: controller.signal,
          cache: 'no-store',
        });
        if (!res.ok) {
          setIsLive(false);
          return;
        }
        const text = (await res.text()).trim();
        const lower = text.toLowerCase();
        if (
          text &&
          !lower.includes('offline') &&
          !lower.includes('error') &&
          !lower.includes('not found') &&
          !lower.includes('no user')
        ) {
          setIsLive(true);
          setUptime(text);
        } else {
          setIsLive(false);
          setUptime('');
        }
      } catch {
        setIsLive(false);
      } finally {
        setChecked(true);
      }
    };

    checkLive();
    const interval = setInterval(checkLive, 60000);

    return () => {
      controller.abort();
      clearInterval(interval);
    };
  }, [channel]);

  if (!channel) return null;

  // When offline, hide completely unless showOfflineCard is enabled
  if (!isLive) {
    if (!checked || !block.showOfflineCard) return null;

    return (
      <a
        href={`https://www.twitch.tv/${channel}`}
        target="_blank"
        rel="noopener noreferrer"
        className="w-full flex items-center justify-between gap-3 px-4 py-3 rounded-[16px] bg-[#9146FF]/10 hover:bg-[#9146FF]/20 border border-[#9146FF]/30 transition-all duration-200 group"
      >
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-[#9146FF] flex items-center justify-center text-white shrink-0 shadow-md">
            <BrandIcon platform="twitch" mode="badge" className="w-4 h-4" />
          </div>
          <div className="text-left">
            <div className="text-xs font-semibold text-white">
              {block.title || `Twitch • ${channel}`}
            </div>
            <div className="text-[11px] text-neutral-400">Сейчас оффлайн • Перейти на канал</div>
          </div>
        </div>
        <ExternalLink className="w-4 h-4 text-neutral-400 group-hover:text-white transition-colors" />
      </a>
    );
  }

  const embedSrc = `https://player.twitch.tv/?channel=${encodeURIComponent(channel)}&parent=${encodeURIComponent(parentHost)}&muted=${block.mutedByDefault ?? true}`;

  return (
    <div className="w-full flex flex-col gap-2 rounded-[16px] overflow-hidden bg-[#120b24]/90 border border-[#9146FF]/60 shadow-[0_0_28px_rgba(145,70,255,0.28)] p-2">
      <div className="flex items-center justify-between px-2 pt-1">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-rose-600 text-white text-[10px] font-bold tracking-wider uppercase animate-pulse">
            <Radio className="w-3 h-3" />
            LIVE СЕЙЧАС
          </span>
          <span className="text-xs font-semibold text-white truncate">
            {block.title || channel}
          </span>
          {uptime && (
            <span className="hidden sm:inline text-[10px] text-purple-200/70 font-mono">
              • {uptime}
            </span>
          )}
        </div>

        <a
          href={`https://www.twitch.tv/${channel}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-[11px] font-medium text-purple-300 hover:text-white transition-colors"
        >
          Открыть <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      <div className="relative w-full aspect-video rounded-[12px] overflow-hidden bg-black">
        <iframe
          src={embedSrc}
          title={block.title || `${channel} Twitch Live`}
          className="absolute inset-0 w-full h-full border-0"
          allowFullScreen
        />
      </div>
    </div>
  );
};
