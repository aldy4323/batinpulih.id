import React, { useState, useEffect } from "react";
import { parseAudioUrl } from "@/lib/audioUtils";
import { Volume2, Loader2 } from "lucide-react";

interface AudioPlayerProps {
  src: string;
  title?: string;
  className?: string;
  compact?: boolean;
}

export function AudioPlayer({ src, title, className = "", compact = false }: AudioPlayerProps) {
  const info = parseAudioUrl(src);

  if (!src || !src.trim()) {
    return <p className="text-xs text-muted-foreground italic">Media belum tersedia.</p>;
  }

  // 1. YOUTUBE LMS VIDEO PLAYER
  if (info.type === "youtube" && info.embedUrl) {
    return (
      <div
        className={`w-full overflow-hidden rounded-2xl border border-border/80 bg-black shadow-md ${className}`}
      >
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

  // 2. GOOGLE DRIVE AUDIO PLAYER (Fetch audio Blob to play in native HTML5 audio player without iframe)
  if (info.type === "drive" && info.fileId) {
    return (
      <GoogleDriveAudioPlayer
        fileId={info.fileId}
        title={title}
        className={className}
        compact={compact}
        embedUrl={info.embedUrl}
      />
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

function GoogleDriveAudioPlayer({
  fileId,
  title,
  className,
  compact,
  embedUrl,
}: {
  fileId: string;
  title?: string;
  className?: string;
  compact?: boolean;
  embedUrl?: string;
}) {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isError, setIsError] = useState(false);

  useEffect(() => {
    let isMounted = true;
    let activeObjectUrl: string | null = null;

    const fetchAudio = async () => {
      setIsLoading(true);
      setIsError(false);

      const driveCandidates = [
        `https://drive.usercontent.google.com/download?id=${fileId}&export=download`,
        `https://docs.google.com/uc?export=download&id=${fileId}`,
        `https://drive.google.com/uc?export=download&id=${fileId}`,
        `https://drive.google.com/uc?id=${fileId}&export=media`,
      ];

      for (const candidateUrl of driveCandidates) {
        try {
          const response = await fetch(candidateUrl);
          if (response.ok) {
            const blob = await response.blob();
            if (isMounted && blob.size > 0) {
              activeObjectUrl = URL.createObjectURL(blob);
              setBlobUrl(activeObjectUrl);
              setIsLoading(false);
              return;
            }
          }
        } catch (err) {
          console.warn("Retrying next candidate for Google Drive audio ID:", fileId, err);
        }
      }

      if (isMounted) {
        setIsLoading(false);
        setIsError(true);
      }
    };

    fetchAudio();

    return () => {
      isMounted = false;
      if (activeObjectUrl) {
        URL.revokeObjectURL(activeObjectUrl);
      }
    };
  }, [fileId]);

  if (isLoading) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <Volume2 className="hidden h-4 w-4 shrink-0 text-muted-foreground sm:block" />
        <div
          className={`w-full flex items-center justify-center gap-2 rounded-xl border border-border/60 bg-muted/30 px-3 text-xs text-muted-foreground ${
            compact ? "h-8" : "h-9"
          }`}
        >
          <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
          <span>Memuat audio...</span>
        </div>
      </div>
    );
  }

  if (isError || !blobUrl) {
    return (
      <div className={`flex items-center gap-2 ${className}`}>
        <Volume2 className="hidden h-4 w-4 shrink-0 text-muted-foreground sm:block" />
        <div
          className={`w-full overflow-hidden rounded-xl border border-border/70 bg-muted/40 ${compact ? "h-8" : "h-9"}`}
        >
          <iframe
            src={embedUrl}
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
        preload="auto"
        src={blobUrl}
        className={`${compact ? "h-8" : "h-9"} w-full rounded-xl`}
      />
    </div>
  );
}
