/** @type {import('next').NextConfig} */
const nextConfig = {
  ...(process.env.NEXT_DIST_DIR ? { distDir: process.env.NEXT_DIST_DIR } : {}),
  images: {
    formats: ["image/avif", "image/webp"],
    dangerouslyAllowSVG: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**",
      },
      {
        protocol: "http",
        hostname: "**",
      },
    ],
  },
  outputFileTracingIncludes: {
    "/api/**": ["./private-samples/**/*"],
  },
  serverExternalPackages: [
    "mongoose",
    "express",
    "multer",
    "cloudinary",
    "googleapis",
    "nodemailer",
    "jszip",
    "bcryptjs",
    "jsonwebtoken",
    "cors",
  ],
};

export default nextConfig;
