import type { NextConfig } from "next";
import withPWAInit from "@ducanh2912/next-pwa";

const withPWA = withPWAInit({
  dest: "public",
  disable: process.env.NODE_ENV === "development",
});

const nextConfig: NextConfig = {
  // 모바일 기기(동일 와이파이 환경)에서 HMR 및 JS 리소스 로드를 허용하기 위한 설정
  allowedDevOrigins: ['192.168.0.16'],
};

export default withPWA(nextConfig);
