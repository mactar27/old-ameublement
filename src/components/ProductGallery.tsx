"use client";

import { useState } from "react";
import { Play } from "lucide-react";
import { isVideoUrl } from "@/lib/media";

export interface GalleryMedia {
  id: string;
  url: string;
  altText?: string | null;
}

export function ProductGallery({
  productName,
  media,
}: {
  productName: string;
  media: GalleryMedia[];
}) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (media.length === 0) {
    return (
      <div className="aspect-[4/3] rounded-2xl border border-[#E2D9CC] bg-[#EFE9DF] flex items-center justify-center text-xs uppercase tracking-widest text-[#57534E]">
        Photographie à ajouter
      </div>
    );
  }

  const current = media[activeIndex] || media[0];
  const currentIsVideo = isVideoUrl(current.url);

  return (
    <div className="space-y-3">
      {/* Grand visuel principal */}
      <div className="relative aspect-[4/3] sm:aspect-square lg:aspect-[4/3] w-full rounded-2xl border border-[#E2D9CC] bg-[#FAF1E4] overflow-hidden">
        {currentIsVideo ? (
          <video
            key={current.url}
            src={current.url}
            controls
            playsInline
            preload="metadata"
            className="h-full w-full object-contain bg-black"
          />
        ) : (
          <img
            src={current.url}
            alt={current.altText || `${productName} — vue ${activeIndex + 1}`}
            className="h-full w-full object-cover object-center"
          />
        )}
      </div>

      {/* Bandeau de miniatures cliquables */}
      {media.length > 1 && (
        <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5 sm:gap-3">
          {media.map((item, idx) => {
            const isActive = idx === activeIndex;
            const isVid = isVideoUrl(item.url);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Afficher la vue ${idx + 1}`}
                className={`relative aspect-[4/3] w-full rounded-xl overflow-hidden bg-[#FAF1E4] transition-all ${
                  isActive
                    ? "ring-2 ring-[#B85D3B] ring-offset-2 ring-offset-[#FAF7F2]"
                    : "border border-[#E2D9CC] opacity-80 hover:opacity-100"
                }`}
              >
                {isVid ? (
                  <>
                    <video
                      src={item.url}
                      muted
                      playsInline
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute inset-0 flex items-center justify-center bg-black/25 text-white">
                      <Play className="w-4 h-4 fill-current" />
                    </span>
                  </>
                ) : (
                  <img
                    src={item.url}
                    alt={item.altText || `${productName} miniature ${idx + 1}`}
                    className="h-full w-full object-cover"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
