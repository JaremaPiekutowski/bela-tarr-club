import path from "path";

import dotenv from "dotenv";
import type { NextConfig } from "next";

dotenv.config({ path: path.join(__dirname, "..", ".env") });

const apiUrl =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";
const apiHost =
  apiUrl && apiUrl.startsWith("http")
    ? new URL(apiUrl).hostname
    : "localhost";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: apiHost,
        pathname: "/media/**",
      },
      {
        protocol: "https",
        hostname: apiHost,
        pathname: "/media/**",
      },
    ],
  },
};

export default nextConfig;
