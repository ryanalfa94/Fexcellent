module.exports = function (api) {
  api.cache(true);
  const isTest = process.env.NODE_ENV === 'test';
  return {
    presets: ['babel-preset-expo'],
    plugins: [
      [
        'module-resolver',
        {
          root: ['.'],
          extensions: ['.ios.js', '.android.js', '.js', '.ts', '.tsx', '.json'],
          alias: {
            '@': './src',
            '@features': './src/features',
            '@core': './src/core',
            '@assets': './src/assets',
          },
        },
      ],
      // Reanimated plugin must be last; not needed for unit tests
      ...(isTest ? [] : ['react-native-reanimated/plugin']),
    ],
  };
};
