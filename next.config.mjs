const wpHost = new URL(process.env.WP_URL || "https://leading-lightskyblue-hawk-74.hostingersite.com").hostname;

/** @type {import('next').NextConfig} */
const nextConfig = {
  // Lets a phone on the same Wi-Fi load dev assets from your PC.
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "172.16.*.*"],
  images: {
    remotePatterns: [{ protocol: "https", hostname: wpHost, pathname: "/wp-content/uploads/**" }],
  },
};
export default nextConfig;
