/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
        remotePatterns: [
            // Keep existing patterns if any, or convert domains to patterns
            {
                protocol: 'https',
                hostname: 'replicate.delivery',
            },
            {
                protocol: 'https',
                hostname: 'prlabsapi.com',
            },
            {
                protocol: 'https',
                hostname: 'pub-static.aiease.ai',
            },
            {
                protocol: 'https',
                hostname: 'storage.googleapis.com',
            }
        ],
        // Deprecated: domains: [...]
    },
};

export default nextConfig;