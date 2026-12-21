import { defineConfig } from "vite-plus";

// Keep the `fmt` and `lint` blocks as plain literals, without variables, spreads,
// or function calls: `vp check`, `vp fmt`, and `vp lint` then read them without
// running this file. Both tools already skip everything in .gitignore (rendered
// decks and test output), so neither block repeats those paths.

export default defineConfig({
  fmt: {
    printWidth: 80,
    // One entry per line with a trailing comma, so additions and removals
    // touch a single line.
    trailingComma: "all",
    objectWrap: "preserve",
    singleAttributePerLine: true,
    sortImports: {},
    // rumdl owns Markdown, and Tombi owns TOML (Oxfmt collapses short arrays).
    ignorePatterns: [
      "playwright-report/**",
      "**/*.md",
      "**/*.toml",
      "pnpm-lock.yaml",
    ],
  },
  lint: {
    plugins: [
      "eslint",
      "typescript",
      "unicorn",
      "oxc",
      "import",
      "jsdoc",
      "promise",
    ],
    categories: {
      correctness: "error",
      suspicious: "error",
      perf: "error",
    },
    env: {
      browser: true,
      builtin: true,
    },
    ignorePatterns: ["playwright-report/**"],
    options: {
      typeAware: true,
      typeCheck: true,
      reportUnusedDisableDirectives: "error",
    },
    overrides: [
      {
        // Playwright tests and tool configs run in Node.
        files: ["tests/**", "*.config.{js,ts}"],
        env: {
          node: true,
        },
      },
    ],
  },
});
