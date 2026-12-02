import { describe, expect, it } from "vitest";
import { buildLayers, characterSvg, LAYER_ORDER, shade } from "../src/character/parts";
import { DEFAULT_LOOK, randomLook, type Look } from "../src/character/look";
import { dreamFrameSvg, homeSvg, stageSvg, townSvg } from "../src/art/backgrounds";

// 같은 무작위 값이 나오게 해서 시험 결과가 매번 같아요
function seeded(seed: number) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}
const looks: Look[] = [DEFAULT_LOOK, ...Array.from({ length: 200 }, (_, i) => randomLook(seeded(i + 1)))];

describe("캐릭터 파츠", () => {
  it("모든 파츠를 정해진 순서대로 겹친다", () => {
    const svg = characterSvg(DEFAULT_LOOK, "daily");
    const order = [...svg.matchAll(/<g id="(\w+)">/g)].map(m => m[1]);
    expect(order).toEqual([...LAYER_ORDER]);
  });

  it("평소와 무대에서 얼굴 생김새 파츠가 같다 (같은 사람으로 보이게)", () => {
    for (const look of looks) {
      const daily = buildLayers(look, "daily"), stage = buildLayers(look, "stage");
      expect(stage.head).toBe(daily.head);
      expect(stage.hairBack).toBe(daily.hairBack);
      expect(stage.nose).toBe(daily.nose);
      expect(stage.brows).toBe(daily.brows);
    }
  });

  it("무대에서는 꾸밈이 더해지고, 못난이 시절 표시(주근깨, 삐친 머리)는 사라진다", () => {
    const look = { ...DEFAULT_LOOK, freckles: true };
    const daily = buildLayers(look, "daily"), stage = buildLayers(look, "stage");
    expect(stage.makeup).not.toBe("");
    expect(stage.effect).not.toBe("");
    expect(daily.effect).toBe("");
    expect(daily.makeup).toContain("circle");
    expect(stage.hairFront).not.toContain("M126 70");
  });

  it("어떤 조합에서도 빈 값이나 숫자 오류가 섞이지 않는다", () => {
    for (const look of looks) for (const mode of ["daily", "stage"] as const) {
      const svg = characterSvg(look, mode, 0.5);
      expect(svg).not.toMatch(/undefined|NaN|null/);
      expect(svg.split("<g").length).toBe(svg.split("</g>").length);
    }
  });

  it("배경과 꿈 액자도 그릴 수 있다", () => {
    for (const svg of [homeSvg(), townSvg(), stageSvg(), dreamFrameSvg(DEFAULT_LOOK)]) {
      expect(svg.startsWith("<svg")).toBe(true);
      expect(svg).not.toMatch(/undefined|NaN/);
    }
  });

  it("색을 밝게, 어둡게 바꾼다", () => {
    expect(shade("#808080", 0)).toBe("#808080");
    expect(shade("#808080", -1)).toBe("#000000");
    expect(shade("#808080", 1)).toBe("#ffffff");
  });
});
