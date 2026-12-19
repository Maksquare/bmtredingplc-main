/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  output: 'standalone',
  poweredByHeader: false,
  compress: true,
  productionBrowserSourceMaps: false,

  env: {
    NEXT_PUBLIC_CPANEL_MEDIA_URL:
      process.env.NEXT_PUBLIC_CPANEL_MEDIA_URL ||
      (process.env.CPANEL_STORAGE_MODE === 'remote_http'
        ? process.env.CPANEL_REMOTE_PUBLIC_BASE_URL || 'https://bmtradingplc.com/assets/uploads'
        : process.env.CPANEL_PUBLIC_ASSET_BASE_URL || '/assets/uploads'),
  },

  images: {
    unoptimized: true,
    minimumCacheTTL: 2592000,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'bmtradingplc.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'www.bmtradingplc.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'files.bmtradingplc.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: '*.bmtradingplc.com',
        pathname: '/**',
      },
    ],
  },

  outputFileTracingExcludes: {
    '*': [
      '.git/**',
      '.github/**',
      '.agents/**',
      'cpanel-starter-kit/**',
      'cpanel-storage/**',
      'inspo/**',
      'supabase/**',
      'scripts/**',
      '.env*',
      'uploads/**',
      'public/assets/uploads/**',
    ],
  },

  async rewrites() {
    return {
      beforeFiles: [],
      afterFiles: [],
      fallback: [
        {
          // Serve runtime-uploaded cPanel assets dynamically when not in static build output
          source: '/assets/uploads/:path*',
          destination: '/api/assets/:path*',
        },
        {
          source: '/uploads/:path*',
          destination: '/api/uploads/:path*',
        },
      ],
    };
  },

  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'X-Frame-Options',
            value: 'DENY',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Permissions-Policy',
            value: 'camera=(), microphone=(), geolocation=()',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
        ],
      },
      {
        source: '/images/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
    ];
  },

  async redirects() {
    return [
      {
        source: '/blog/:path*',
        destination: '/products',
        permanent: true,
      },
      {
        source: '/blog',
        destination: '/products',
        permanent: true,
      },
    ];
  },

  experimental: {
    webpackMemoryOptimizations: true,
    optimizePackageImports: [
      '@phosphor-icons/react',
      'framer-motion',
      'three',
      'recharts',
    ],
    serverActions: {
      allowedOrigins: [
        'bmtradingplc.com',
        'www.bmtradingplc.com',
        '*.bmtradingplc.com',
        'localhost:3000',
        'localhost:3001',
      ],
    },
  },
};

module.exports = nextConfig;
