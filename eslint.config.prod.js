import js from "@eslint/js";
import tsPlugin from "@typescript-eslint/eslint-plugin";
import tsParser from "@typescript-eslint/parser";
import prettierConfig from "eslint-config-prettier/flat";
import pluginVue from "eslint-plugin-vue";
import vueParser from "vue-eslint-parser";

export default [
  {
    ignores: [
      "dist/**",
      "unpackage/**",
      "node_modules/**",
      "*.config.js",
      "vite.config.ts",
      "eslint.config*.js"
    ]
  },

  /* =====================
   * JS（生产严格）
   * ===================== */
  {
    files: ["**/*.js"],
    languageOptions: {
      ecmaVersion: "latest",
      sourceType: "module",
    },
    rules: {
      ...js.configs.recommended.rules,

      // 禁止调试代码
      "no-console": "error",
      "no-debugger": "error",

      // 严格约束
      "no-unused-vars": "error",
      "no-var": "error",
      "prefer-const": "error",
    },
  },

  /* =====================
   * TS（生产严格）
   * ===================== */
  {
    files: ["src/**/*.ts", "src/**/*.d.ts", "*.d.ts"],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        project: ["./tsconfig.json"],
        tsconfigRootDir: import.meta.dirname,
        ecmaVersion: "latest",
        sourceType: "module",
      },
    },
    plugins: {
      "@typescript-eslint": tsPlugin,
    },
    rules: {
      ...tsPlugin.configs["recommended-type-checked"].rules,

      // 更严格
      "@typescript-eslint/no-floating-promises": "error",
      "@typescript-eslint/no-misused-promises": "error",
      "@typescript-eslint/no-explicit-any": "off",
      "@typescript-eslint/no-unused-vars": "off",
      "@typescript-eslint/no-unsafe-assignment": "off",
      "@typescript-eslint/no-unsafe-argument": "off",
      "@typescript-eslint/no-unsafe-call": "off",
      "@typescript-eslint/no-unsafe-member-access": "off",
      "@typescript-eslint/no-unsafe-return": "off",
      "@typescript-eslint/no-redundant-type-constituents": "off",

      // 禁止弱类型滥用
      "@typescript-eslint/ban-ts-comment": "warn",
    },
  },

  /* =====================
   * Vue（生产严格）
   * ===================== */
  {
    files: ["**/*.vue"],
    languageOptions: {
      parser: vueParser,
      parserOptions: {
        parser: tsParser,
        ecmaVersion: "latest",
        sourceType: "module",
      },
      globals: {
        uni: "readonly",
        wx: "readonly",
        getCurrentPages: "readonly",
        getApp: "readonly",
      },
    },
    plugins: {
      vue: pluginVue,
      "@typescript-eslint": tsPlugin,
    },
    rules: {
      ...pluginVue.configs.recommended.rules,

      // Vue 严格规则
      "vue/multi-word-component-names": "off",
      "vue/no-unused-vars": "warn",
      "vue/no-setup-props-destructure": "off",
      "vue/no-deprecated-html-element-is": "off",
      "vue/attributes-order": "off",

      // 生产建议
      "vue/no-v-html": "warn", // 防止 XSS
      "vue/no-unused-components": "warn",
    },
  },
  {
    files: ["**/*.d.ts"],
    rules: {
      "@typescript-eslint/no-empty-object-type": "off",
      "@typescript-eslint/no-explicit-any": "off",
      "@typescript-eslint/no-unused-vars": "off"
    }
  },

  /* =====================
   * 关闭 prettier 冲突
   * ===================== */
  prettierConfig,
];
