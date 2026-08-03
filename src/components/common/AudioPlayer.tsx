import React, { useState } from "react";
import { parseAudioUrl } from "@/lib/audioUtils";
import { Volume2 } from "lucide-react";

interface AudioPlayerProps {
  src: string;
  title?: string;
  className?: string;
  compact?: boolean;
}

export function AudioPlayer({ src, title, className = "", compact = false }: AudioPlayerProps) {
  const info = parseAudioUrl(src);
  const [candidateIndex, setCandidateIndex] = useState(0);
  const [useIframeFallback, setUseIframeFallback] = useState(false);

  if (!src || !src.trim()) {
    return <p className="text-xs text-muted-foreground italic">Media belum tersedia.</p>;
  }

  // 1. YOUTUBE LMS VIDEO PLAYER
  if (info.type === "youtube" && info.embedUrl) {
    return (
      <div className={`w-full overflow-hidden rounded-2xl border border-border/80 bg-black shadow-md ${className}`}>
        <div className={`relative aspect-video w-full ${compact ? "max-h-[220px]" : ""}`}>
          <iframe
            src={`${info.embedUrl}&controls=1&modestbranding=1&rel=0&playsinline=1`}
            title={title || "Video Player"}
            className="absolute inset-0 h-full w-full border-0 rounded-2xl"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            allowFullScreen
          />
        </div>
      </div>
    );
  }

  // 2. GOOGLE DRIVE AUDIO PLAYER (Native HTML5 Audio with candidate URL rotation)
  if (info.type === "drive" && info.fileId) {
    const driveCandidates = [
      `https://drive.google.com/uc?export=download&id=${info.fileId}`,
      `https://docs.google.com/uc?export=download&id=${info.fileId}`,
      `https://drive.google.com/uc?id=${info.fileId}&export=media`,
      `https://lh3.googleusercontent.com/d/${info.fileId}`,
      `https://drive.usercontent.google.com/download?id=${info.fileId}&export=download&confirm=t`,
    ];

    const currentDriveSrc = driveCandidates[candidateIndex] || driveCandidates[0];

    const handleAudioError = () => {
      if (candidateIndex < driveCandidates.length - 1) {
        setCandidateIndex((prev) => prev + 1);
      } else {
        setUseIframeFallback(true);
      }
    };

    if (useIframeFallback) {
      return (
        <div className={`flex items-center gap-2 ${className}`}>
          <Volume2 className="hidden h-4 w-4 shrink-0 text-muted-foreground sm:block" />
          <div className={`w-full overflow-hidden rounded-xl border border-border/70 bg-muted/40 ${compact ? "h-8" : "h-9"}`}>
            <iframe
              src={info.embedUrl}
              title={title || "Audio Player"}
              className="h-9 w-full border-0 rounded-xl opacity-90"
              allow="autoplay; encrypted-media"
            />
          </div>
        </div>
      );
    }

    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <Volume2 className="hidden h-4 w-4 shrink-0 text-muted-foreground sm:block" />
        <audio
          controls
          preload="metadata"
          src={currentDriveSrc}
          onError={handleAudioError}
          className={`${compact ? "h-8" : "h-9"} w-full rounded-xl`}
        />
      </div>
    );
  }

  // 3. DIRECT MP3/WAV PLAYER
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      <Volume2 className="hidden h-4 w-4 shrink-0 text-muted-foreground sm:block" />
      <audio
        controls
        preload="metadata"
        src={info.directUrl}
        className={`${compact ? "h-8" : "h-9"} w-full rounded-xl`}
      />
    </div>
  );
}







