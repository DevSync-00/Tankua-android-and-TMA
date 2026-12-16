/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ["@tankua/ui"],
  // redirect() in the static root page sends a 307 with no Location header,
  // which Google reports as a redirect error. Redirect at the edge instead.
  async redirects() {
    return [{ source: "/", destination: "/login", permanent: false }];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
      {
        protocol: "https",
        hostname: "upload.wikimedia.org",
      },
      {
        protocol: "https",
        hostname: "images.pexels.com",
      },
    ],
  },
};

module.exports = nextConfig;

