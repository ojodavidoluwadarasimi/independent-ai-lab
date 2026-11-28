import { describe, expect, it } from "vitest";
import { buildCss, buildSvg, DEFAULT_PARAMS, sanitize } from "../features/background-studio/compose";

describe("background composition", () => {
  it("clamps out of range values and drops invalid colours", () => {
    const s = sanitize({ ...DEFAULT_PARAMS, colors: ["red", "javascript:alert(1)", "#00ff88"], intensity: 900, angle: -5, layers: 99, blur: NaN });
    expect(s.colors).toEqual(["#00ff88"]);
    expect(s.intensity).toBe(100);
    expect(s.angle).toBe(0);
    expect(s.layers).toBe(6);
    expect(s.blur).toBe(0);
  });
  it("falls back to default colours when none are valid", () => {
    expect(sanitize({ ...DEFAULT_PARAMS, colors: ["nope"] }).colors).toEqual(DEFAULT_PARAMS.colors);
  });
  it("produces an svg without script content", () => {
    const svg = buildSvg({ ...DEFAULT_PARAMS, colors: ["#00ff88", "\"><script>x</script>"] });
    expect(svg.startsWith("<svg")).toBe(true);
    expect(svg).not.toContain("<script");
  });
  it("produces css", () => {
    expect(buildCss(DEFAULT_PARAMS)).toContain("background");
  });
});
