// eslint.config.js
const isProd = process.env.NODE_ENV === 'production';

const configPath = isProd ? './eslint.config.prod.js' : './eslint.config.dev.js';

// export default await import(configPath).then(mod => mod.default);
// CommonJS 语法导出
module.exports = require(configPath);
