import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Fully static, client-side app — no server runtime. Deployable to any static host.
  output: "export",
  images: { unoptimized: true },
  // Pixel-perfect rendering relies on exact dimensions; keep React strict checks on.
  reactStrictMode: true,
  // Allow local network devices (e.g. phone on same Wi-Fi) to access the dev server.
  allowedDevOrigins: ["192.168.1.8"],
};

export default nextConfig;
