module.exports = function (api) {
  api.cache(true);
  return {
    presets: ['babel-preset-expo'],
    // Плагин reanimated должен идти последним.
    plugins: ['react-native-reanimated/plugin'],
  };
};
