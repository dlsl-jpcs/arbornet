import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const css = readFileSync(resolve(process.cwd(), "src/app/globals.css"), "utf8");

const TOKENS: Record<string, string> = {
  "--color-bg-page": "#EFEAE2",
  "--color-bg-subtle": "#D1D8D2",
  "--color-bg-card": "#F7F4EF",
  "--color-bg-inverse": "#5A4A3B",
  "--color-bg-plants": "#4A6339",
  "--color-bg-animals": "#3E6B7E",
  "--color-text-primary": "#5A4A3B",
  "--color-text-muted": "#6B5C4C",
  "--color-text-on-dark": "#EFEAE2",
  "--color-text-accent": "#4A6339",
  "--color-text-link": "#3E6B7E",
  "--color-text-on-dark-accent": "#D1D8D2",
  "--color-action-primary": "#4A6339",
  "--color-accent-moss": "#6E8A59",
  "--color-accent-blue": "#73A0B4",
  "--color-border-default": "#D1D8D2",
  "--color-border-field-on-dark": "#C2BAB0",
  "--color-bg-placeholder-plant": "#BBC4AB",
  "--color-bg-placeholder-animal": "#BDCCD0",
};

describe("design tokens in globals.css", () => {
  it.each(Object.entries(TOKENS))("defines %s as %s", (name, hex) => {
    expect(css).toContain(`${name}: ${hex}`);
  });
});
