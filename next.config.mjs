/** @type {import('next').NextConfig} */
const nextConfig = {
    images: {
        domains: [
            'replicate.delivery',
            'prlabsapi.com' // Added new domain
        ],
    },
};

export default nextConfig; // Ensure export default is used for .mjs