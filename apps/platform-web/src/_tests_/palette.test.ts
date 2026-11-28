import { describe, expect, it } from "vitest";
import { extractPalette } from "../features/background-studio/palette";

function solid(rgbs: [number, number, number][], each: number) {
  const data: number[] = [];
  for (const [r, g, b] of rgbs) for (let i = 0; i < each; i++) data.push(r, g, b, 255);
  return { data, width: each * rgbs.length, height: 1 };
}

describe("extractPalette", () => {
  it("returns the most common colour first", () => {
    const img = solid([[255, 0, 0]], 300);
    img.data.push(...solid([[0, 0, 255]], 50).data);
    img.width += 50;
    const p = extractPalette(img);
    expect(p.dominant[0]).toBe("#ff0000");
    expect(p.dominant).toContain("#0000ff");
  });
  it("ignores transparent pixels", () => {
    const p = extractPalette({ data: [10, 200, 10, 0, 0, 0, 255, 255], width: 2, height: 1 });
    expect(p.dominant).toEqual(["#0000ff"]);
  });
  it("generates complementary colours", () => {
    expect(extractPalette(solid([[255, 0, 0]], 100)).complementary).toHaveLength(1);
  });
});
