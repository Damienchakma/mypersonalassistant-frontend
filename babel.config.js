module.exports = function (api) {
    api.cache(true);
    return {
        presets: ['babel-preset-expo'],
        plugins: [
            [
                'module-resolver',
                {
                    root: ['./'],
                    alias: {
                        '@components': './src/components',
                        '@screens': './src/screens',
                        '@services': './src/services',
                        '@store': './src/store',
                        '@utils': './src/utils',
                        '@models': './src/models',
                        '@hooks': './src/hooks',
                        '@assets': './src/assets',
                        '@constants': './src/constants',
                        '@ai': './src/ai',
                        '@visualization': './src/visualization',
                    },
                },
            ],
        ],
    };
};
