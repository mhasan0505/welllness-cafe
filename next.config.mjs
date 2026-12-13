/** @type {import('next').NextConfig} */
const nextConfig = {
  serverExternalPackages: ["mysql2"],
  images: {
    unoptimized: true,
  },
  async redirects() {
    return [
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/menu.html", destination: "/menu", permanent: true },
      { source: "/cakes.html", destination: "/cakes", permanent: true },
      { source: "/about.html", destination: "/about", permanent: true },
      { source: "/outlets.html", destination: "/outlets", permanent: true },
      { source: "/blog.html", destination: "/blog", permanent: true },
      { source: "/careers.html", destination: "/careers", permanent: true },
      { source: "/contact.html", destination: "/contact", permanent: true },
      { source: "/admin.html", destination: "/admin", permanent: true },
    ];
  },
};

export default nextConfig;
