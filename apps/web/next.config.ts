import type { NextConfig } from 'next';

const config: NextConfig = {
  // Plain static files: served by nginx locally, by S3 + CloudFront on AWS. No Node server.
  output: 'export',
  images: { unoptimized: true },
};

export default config;
