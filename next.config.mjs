/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [
      { source: "/about", destination: "/harsh-veer-nirwan", permanent: true },
      { source: "/harshveer-singh-nirwan", destination: "/harsh-veer-nirwan", permanent: true },
      { source: "/harsh-nirwan", destination: "/harsh-veer-nirwan", permanent: true }
    ];
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "**" },
      { protocol: "http", hostname: "**" }
    ]
  }
};

export default nextConfig;
