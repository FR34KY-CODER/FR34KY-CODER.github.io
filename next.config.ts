import type { NextConfig } from "next";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";

const downloadsDir = join(process.cwd(), "public", "music", "downloads");
const hasLocalDownloads =
  existsSync(downloadsDir) &&
  readdirSync(downloadsDir).some((file) => file.endsWith(".mp3"));

const DEFAULT_AUDIO_RELEASE_BASE =
  "https://github.com/FR34KY-CODER/FR34KY-CODER.github.io/releases/download/audio-library-v1";

const nextConfig: NextConfig = {
  output: process.env.GITHUB_ACTIONS ? "export" : undefined,
  env: {
    NEXT_PUBLIC_STATIC_CONTACT: process.env.GITHUB_ACTIONS ? "true" : "false",
    NEXT_PUBLIC_AUDIO_RELEASE_BASE:
      process.env.NEXT_PUBLIC_AUDIO_RELEASE_BASE ??
      (process.env.GITHUB_ACTIONS || !hasLocalDownloads
        ? DEFAULT_AUDIO_RELEASE_BASE
        : ""),
  },
  images: {
    unoptimized: true,
  },
};

export default nextConfig;

