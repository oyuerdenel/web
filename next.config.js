const createNextIntlPlugin = require('next-intl/plugin');
const withNextIntl = createNextIntlPlugin();

/** @type {import('next').NextConfig} */
const nextConfig = {
    logging: {
        fetches: {
            fullUrl: true
        }
    },
    reactStrictMode: true,
    swcMinify: true,
    // webpack: (config, context) => {
    //     // Enable polling based on env variable being set
    //     if (process.env.NEXT_WEBPACK_USEPOLLING) {
    //         config.watchOptions = {
    //             poll: 500,
    //             aggregateTimeout: 300
    //         }
    //     }
    //     return config
    // },
    serverRuntimeConfig: {
        PROJECT_ROOT: __dirname
    }
}

module.exports = withNextIntl(nextConfig);