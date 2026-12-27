/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return {
      fallback: [
        { source: "/api/:path*", destination: "https://helpingheart-caller-k4heirylt-my-ai-s-and-projects.vercel.app/api/:path*" }
      ]
    };
  }
};
export default nextConfig;
