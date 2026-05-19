import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // OrbStack がコンテナに発行する *.orb.local ドメインから
  // dev サーバ (/_next/* や HMR) にアクセスできるようにする
  allowedDevOrigins: ["**.orb.local"],
};

export default nextConfig;
