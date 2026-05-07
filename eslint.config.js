const isProd = process.env.NODE_ENV === 'production';

const configPath = isProd
  ? './eslint.config.prod.js'
  : './eslint.config.dev.js';

const config = await import(configPath);

export default config.default;
