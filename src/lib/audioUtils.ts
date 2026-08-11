export type AudioSourceType = "youtube" | "drive" | "direct";

export interface AudioSourceInfo {
  type: AudioSourceType;
  originalUrl: string;
  directUrl: string;
  embedUrl?: string;
  fileId?: string;
  videoId?: string;
}

/**
 * Parses any audio URL (Direct MP3/WAV, Google Drive, YouTube)
 * and returns structured info with direct streamable links and embed URLs.
 */
export function parseAudioUrl(url: string): AudioSourceInfo {
  if (!url || typeof url !== "string") {
    return { type: "direct", originalUrl: "", directUrl: "" };
  }

  const cleanUrl = url.trim();

  // 1. Check for YouTube URLs (watch, share, embed, shorts, music)
  const youtubeRegex =
    /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?|shorts)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/;
  const ytMatch = cleanUrl.match(youtubeRegex);

  if (ytMatch && ytMatch[1]) {
    const videoId = ytMatch[1];
    return {
      type: "youtube",
      originalUrl: cleanUrl,
      videoId,
      directUrl: cleanUrl,
      embedUrl: `https://www.youtube.com/embed/${videoId}?autoplay=0&rel=0`,
    };
  }

  // 2. Check for Google Drive URLs (file/d, open?id=, uc?id=, drive.usercontent)
  const sanitizedDriveUrl = cleanUrl.replace(/\/FILE_ID\//i, "/");
  const driveRegex =
    /(?:drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?.*id=)|docs\.google\.com\/file\/d\/|drive\.usercontent\.google\.com\/download\?id=)([a-zA-Z0-9_-]+)/;
  const driveMatch = sanitizedDriveUrl.match(driveRegex);

  if (driveMatch && driveMatch[1]) {
    const fileId = driveMatch[1];
    return {
      type: "drive",
      originalUrl: cleanUrl,
      fileId,
      // Direct stream URL for HTML5 audio tags (google usercontent download endpoint)
      directUrl: `https://drive.usercontent.google.com/download?id=${fileId}&export=download`,
      embedUrl: `https://drive.google.com/file/d/${fileId}/preview`,
    };
  }

  // 3. Fallback to Direct audio URL (MP3, WAV, OGG, etc.)
  return {
    type: "direct",
    originalUrl: cleanUrl,
    directUrl: cleanUrl,
  };
}
