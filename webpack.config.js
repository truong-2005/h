const createExpoWebpackConfigAsync = require("@expo/webpack-config");

module.exports = async function (env, argv) {
  const config = await createExpoWebpackConfigAsync(env, argv);
  config.devServer = {
    ...config.devServer,
    proxy: {
      "/api": {
        // IP backend của bạn
        target: "http://10.17.6.150:8080", 
        changeOrigin: true,
      },
    },
  };
  return config;
};