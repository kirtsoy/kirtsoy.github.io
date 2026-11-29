'use client';

import React, { useEffect, useState } from 'react';
import { InstagramEmbedBlockData } from '@/types/profile';
import {
  getSafeBeholdFeedUrl,
  getSafeInstagramEmbedUrl,
  sanitizeHandle,
  sanitizeUrl,
} from '@/lib/url';
import { BrandIcon } from './BrandIcons';
import { ExternalLink, Play } from 'lucide-react';

interface InstagramEmbedCardProps {
  block: InstagramEmbedBlockData;
}

interface BeholdPost {
  id: string;
  permalink: string;
  mediaUrl: string;
  thumbnailUrl?: string;
  mediaType?: string;
  caption?: string;
}

export const InstagramEmbedCard: React.FC<InstagramEmbedCardProps> = ({ block }) => {
  const username = sanitizeHandle(block.username);
  const mode = block.mode || 'reels';
  const beholdUrl = mode === 'behold' ? getSafeBeholdFeedUrl(block.beholdFeedUrl) : '';
  const [beholdPosts, setBeholdPosts] = useState<BeholdPost[]>([]);
  const [beholdLoading, setBeholdLoading] = useState<boolean>(false);

  useEffect(() => {
    if (!beholdUrl) {
      setBeholdPosts([]);
      return;
    }

    const controller = new AbortController();
    setBeholdLoading(true);

    fetch(beholdUrl, { signal: controller.signal })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        const list = Array.isArray(data) ? data : data?.posts;
        if (Array.isArray(list)) {
          setBeholdPosts(list.slice(0, 6));
        }
      })
      .catch(() => {})
      .finally(() => setBeholdLoading(false));

    return () => controller.abort();
  }, [beholdUrl]);

  const validEmbeds = (block.postUrls || [])
    .map((u) => ({ raw: u, embed: getSafeInstagramEmbedUrl(u) }))
    .filter((item) => Boolean(item.embed));

  const profileUrl = username ? `https://www.instagram.com/${username}/` : 'https://www.instagram.com/';

  return (
    <div className="w-full flex flex-col gap-3 rounded-[16px] overflow-hidden bg-gradient-to-br from-[#833ab4]/20 via-[#fd1d1d]/15 to-[#fcb045]/15 border border-pink-500/30 shadow-lg p-3">
      {/* Фирменная узнаваемая шапка Instagram */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div
            className="w-8 h-8 rounded-full flex items-center justify-center text-white shadow-md shrink-0"
            style={{
              background:
                'radial-gradient(circle at 30% 107%, #fdf497 0%, #fdf497 5%, #fd5949 45%, #d6249f 60%, #285AEB 90%)',
            }}
          >
            <BrandIcon platform="instagram" mode="badge" className="w-4 h-4" />
          </div>
          <div className="text-left">
            <div className="text-xs font-semibold text-white leading-tight">
              {block.title || 'Instagram'}
            </div>
            <div className="text-[11px] text-pink-200/80">
              {username ? `@${username}` : 'Instagram Profile'}
            </div>
          </div>
        </div>

        <a
          href={profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-[11px] font-semibold px-3 py-1.5 rounded-full text-white shadow-sm transition-transform hover:scale-105 active:scale-95"
          style={{
            background: 'linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)',
          }}
        >
          Открыть <ExternalLink className="w-3 h-3" />
        </a>
      </div>

      {/* Режим 2: Автолента Behold.so */}
      {mode === 'behold' && beholdUrl ? (
        beholdLoading ? (
          <div className="py-8 text-center text-xs text-pink-100/70">
            Загрузка ленты Instagram...
          </div>
        ) : beholdPosts.length > 0 ? (
          <div className="grid grid-cols-3 gap-1.5">
            {beholdPosts.map((post) => {
              const imgSrc = sanitizeUrl(post.thumbnailUrl || post.mediaUrl);
              const linkHref = sanitizeUrl(post.permalink);
              return (
                <a
                  key={post.id}
                  href={linkHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="relative aspect-square rounded-lg overflow-hidden bg-black/40 group"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={imgSrc}
                    alt={post.caption || 'Instagram post'}
                    loading="lazy"
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                  {post.mediaType === 'VIDEO' && (
                    <div className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-black/60 flex items-center justify-center text-white">
                      <Play className="w-2.5 h-2.5 fill-current" />
                    </div>
                  )}
                </a>
              );
            })}
          </div>
        ) : (
          <div className="py-5 text-center text-xs text-pink-100/70">
            Не удалось загрузить посты из Behold.so
          </div>
        )
      ) : validEmbeds.length > 0 ? (
        /* Режим 1: Избранные Reels / Посты по ссылкам (вертикальная лента в fixed контейнере) */
        <div
          className={`flex flex-col gap-3 ${
            validEmbeds.length > 1 ? 'max-h-[540px] overflow-y-auto pr-1' : ''
          }`}
        >
          {validEmbeds.map((item, idx) => (
            <div
              key={`${item.embed}-${idx}`}
              className="w-full shrink-0 rounded-[12px] overflow-hidden bg-white border border-white/15"
            >
              <iframe
                src={item.embed}
                title={`Instagram Embed ${idx + 1}`}
                className="w-full h-[500px] border-0"
                loading="lazy"
                allowTransparency
              />
            </div>
          ))}
        </div>
      ) : (
        /* Запасная карточка, если ссылки на Reels пока не добавлены */
        <a
          href={profileUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="w-full py-5 px-4 rounded-[12px] bg-black/35 hover:bg-black/50 border border-white/10 flex flex-col items-center justify-center gap-1.5 transition-colors text-center"
        >
          <span className="text-xs font-medium text-white">
            Смотреть Reels и фото @{username || 'kirtsoy'} в Instagram
          </span>
          <span className="text-[11px] text-pink-200/70">
            Добавь ссылки на Reels или Behold-фид в админке, чтобы встроить их прямо сюда
          </span>
        </a>
      )}
    </div>
  );
};
