// babel.config.js
module.exports = {
  presets: ['babel-preset-expo'],
  plugins: [
    ['babel-plugin-transform-import-meta', { useRelativePath: true }],
    // falls du react-native-reanimated nutzt:
    // 'react-native-reanimated/plugin',
  ],
};
