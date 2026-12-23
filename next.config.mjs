const wpHost = new URL(process.env.WP_URL || "https://leading-lightskyblue-hawk-74.hostingersite.com").hostname;

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Lets a phone on the same Wi-Fi load dev assets from your PC.
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "172.16.*.*"],
  images: {
    minimumCacheTTL: 60 * 60 * 24 * 30,
    // WebP only: AVIF files are a little smaller but take much longer to create on the first visit.
    formats: ["image/webp"],
    remotePatterns: [{ protocol: "https", hostname: wpHost, pathname: "/wp-content/uploads/**" }],
  },
};
export default nextConfig;
