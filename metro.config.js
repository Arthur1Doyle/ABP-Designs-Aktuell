// metro.config.js
const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

// Wir fügen Aliase hinzu, damit der Web-Bundler keine nativen Module lädt
const aliasesForWeb = {
  'three': path.resolve(__dirname, 'shims/empty.web.js'),
  '@react-three/fiber': path.resolve(__dirname, 'shims/empty.web.js'),
  '@react-three/drei': path.resolve(__dirname, 'shims/empty.web.js'),
  'zustand/middleware': path.resolve(__dirname, 'shims/zustand-middleware.web.js'),
};

config.resolver.extraNodeModules = new Proxy({}, {
  get: (target, name) =>
    aliasesForWeb[name] || path.join(process.cwd(), `node_modules/${name}`),
});

module.exports = config;
