module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: [
    // Lee las variables del archivo .env (ver .env.example).
    // Después de cambiar el .env: npm start -- --reset-cache
    [
      'module:react-native-dotenv',
      {
        moduleName: '@env',
        path: '.env',
        safe: false,
        allowUndefined: true,
      },
    ],
  ],
};
