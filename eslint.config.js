const globals = require("globals");
module.exports = [
  { ignores: ["dist/**"] },
  {
    languageOptions: {
      globals: {
        ...globals.node,
        ...globals.browser,
        ...globals.jest,
        categories: "readonly",
        filterExpenses: "readonly",
        calculateTotalExpense: "readonly",
      },
    },
    rules: {
      "no-undef": "error",
      "no-unused-vars": "error",
      "no-unreachable": "error",
      "no-dupe-keys": "error",
      eqeqeq: "error",
    },
  },
];
