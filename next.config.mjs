const wpHost = new URL(process.env.WP_URL || "https://dash.zaeyra.com").hostname;

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Moving between pages reuses a copy for at most 30 seconds (the default is 5 minutes), so price changes show.
  experimental: { staleTimes: { static: 30 } },
  // Lets a phone on the same Wi-Fi load dev assets from your PC.
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "172.16.*.*"],
  images: {
    minimumCacheTTL: 60 * 60 * 24 * 30,
    // WebP only: AVIF files are a little smaller but take much longer to create on the first visit.
    formats: ["image/webp"],
    qualities: [75, 90],
    remotePatterns: [{ protocol: "https", hostname: wpHost, pathname: "/wp-content/uploads/**" }],
  },
};
export default nextConfig;
