import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  output: 'export',
  basePath: '/sodepois-site/arkkhe',
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
