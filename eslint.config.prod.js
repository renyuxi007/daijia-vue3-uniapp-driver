// ✅ 使用 CommonJS 写法，避免 ESM / CJS 混用报错（尤其在 uni-app / vite5 环境中）

// 导入 ESLint 所需插件与解析器
const pluginVue = require('eslint-plugin-vue'); // Vue 官方 ESLint 插件（检查 .vue 文件语法）
const tsPlugin = require('@typescript-eslint/eslint-plugin'); // TypeScript ESLint 插件（提供 TS 专属规则）
const tsParser = require('@typescript-eslint/parser'); // TypeScript 解析器（让 ESLint 能理解 TS 语法）
const vueParser = require('vue-eslint-parser'); // Vue 文件解析器（让 ESLint 能解析 template/script/styles）
const prettierConfig = require('eslint-config-prettier'); // Prettier 配置，用于禁用与 Prettier 冲突的规则
const pluginPrettier = require('eslint-plugin-prettier'); // Prettier 插件，可在 ESLint 中直接检测格式问题

/**
 * @type {import('eslint').Linter.Config[]}
 * Flat Config 风格配置数组（ESLint 8+ 推荐）
 */
module.exports = [
  {
    // ✅ 要检查的文件类型
    files: ['**/*.vue', '**/*.ts', '**/*.js'],

    // 🚫 忽略不需要检查的目录
    ignores: ['dist/**', 'unpackage/**', 'node_modules/**'],

    /* -----------------------
     * 语言解析相关设置
     * ----------------------- */
    languageOptions: {
      // 使用 Vue 文件解析器（支持 template、script、styles）
      parser: vueParser,

      // 内部使用 TypeScript 解析器处理 <script lang="ts"> 和 .ts 文件
      parserOptions: {
        parser: tsParser,
        ecmaVersion: 'latest', // 支持最新 ECMAScript 语法
        sourceType: 'module', // 使用 ES 模块导入语法 (import/export)
      },

      // 全局变量定义，避免 “未定义变量” 报错
      globals: {
        uni: 'readonly', // uni-app 全局对象
        wx: 'readonly', // 微信小程序全局对象
        WechatMiniprogram: 'readonly',
        getCurrentPages: 'readonly',
        getApp: 'readonly',
        UniApp: 'readonly',
        UniHelper: 'readonly',
        App: 'readonly',
        Page: 'readonly',
        Component: 'readonly',
        AnyObject: 'readonly',
      },
    },

    /* -----------------------
     * 插件配置部分
     * ----------------------- */
    plugins: {
      vue: pluginVue, // Vue ESLint 插件
      '@typescript-eslint': tsPlugin, // TypeScript ESLint 插件
      prettier: pluginPrettier, // Prettier ESLint 插件，用于格式检测
    },

    /* -----------------------
     * 自定义规则部分
     * ----------------------- */
    rules: {
      /* --------------------
       * Vue 官方推荐规则
       * -------------------- */
      // 启用 Vue 推荐规则集（基础规则，适合大多数项目）
      ...pluginVue.configs.recommended.rules,

      /* --------------------
       * Vue 特有规则优化
       * -------------------- */
      'vue/multi-word-component-names': 'off', // 允许单词组件名，方便开发
      'vue/no-setup-props-destructure': 'off', // 允许在 setup 中解构 props
      'vue/no-deprecated-html-element-is': 'off', // 允许使用被废弃的 is 属性（兼容旧项目）

      /* --------------------
       * TypeScript 规则
       * -------------------- */
      '@typescript-eslint/no-unused-vars': 'error', // 未使用变量仅警告（不强制报错）

      /* --------------------
       * 调试相关
       * -------------------- */
      'no-console': 'error', // 允许使用 console.log 调试
      'no-debugger': 'error', // 允许使用 debugger（开发环境方便调试）

      /* --------------------
       * Prettier 格式规则
       * -------------------- */
      'prettier/prettier': [
        'warn', // 使用警告而非报错方式提示格式问题
        {
          semi: true, // 每句结尾加分号
          singleQuote: true, // 使用单引号
          printWidth: 100, // 每行最大长度 100 字符
          trailingComma: 'all', // 对象或数组最后一个元素后加逗号
          arrowParens: 'avoid', // 单参数箭头函数省略括号
          endOfLine: 'auto', // 自动识别换行符（跨平台兼容）
          bracketSpacing: true, // 对象大括号内留空格
          tabWidth: 2, // 每层缩进 2 个空格
          useTabs: false, // 使用空格代替 Tab
          vueIndentScriptAndStyle: false, // Vue 文件中 script/styles 不额外缩进
        },
      ],
    },
  },

  /* -----------------------
   * 兼容 Prettier 的配置
   * -----------------------
   * 禁用与 Prettier 格式冲突的 ESLint 规则
   * 例如：max-len、quotes、indent 等
   */
  prettierConfig,
];
