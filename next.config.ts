/** @type {import('next').NextConfig} */
const nextConfig = {
  // Tu configuración existente para las imágenes
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.pexels.com',
        pathname: '/**',
      },
    ],
  },
  // La nueva configuración para permitir QR más pesados (PNGs)
  experimental: {
    serverActions: {
      bodySizeLimit: '5mb',
    },
  },
};

export default nextConfig;