/** @type {import('next').NextConfig} */
const nextConfig = {
  // The site is exported as static files and served by GitHub Pages.
  output: 'export',
  reactStrictMode: true,
  images: { unoptimized: true },
  // Inlines the CSS the first screen needs, so the page is readable before the stylesheet arrives.
  experimental: { optimizeCss: true },
};

module.exports = nextConfig;
