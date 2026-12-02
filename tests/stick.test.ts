import { describe, expect, it } from "vitest";
import { clampKnob, STICK, stickDir } from "../src/ui/stick";

describe("조이스틱 방향", () => {
  it("가운데 근처에서는 멈춰요", () => {
    expect(stickDir(0, 0)).toBe(null);
    expect(stickDir(STICK.deadZone - 1, 0)).toBe(null);
  });

  it("미는 쪽으로 걸어요", () => {
    expect(stickDir(0, -40)).toBe("up");
    expect(stickDir(0, 40)).toBe("down");
    expect(stickDir(-40, 0)).toBe("left");
    expect(stickDir(40, 0)).toBe("right");
    expect(stickDir(40, -10)).toBe("right");
    expect(stickDir(10, -40)).toBe("up");
  });

  it("손을 떼지 않고 방향을 바꿀 수 있어요", () => {
    let dir = stickDir(40, 0);
    expect(dir).toBe("right");
    dir = stickDir(5, 40, dir);
    expect(dir).toBe("down");
    dir = stickDir(-40, 5, dir);
    expect(dir).toBe("left");
  });

  it("대각선 근처에서는 방향이 떨리지 않아요", () => {
    expect(stickDir(40, -38, "up")).toBe("up");
    expect(stickDir(38, -40, "right")).toBe("right");
    // 아예 다른 쪽으로 밀면 바로 바뀌어요
    expect(stickDir(-40, 38, "up")).toBe("left");
  });

  it("손잡이는 바깥 원을 넘지 않아요", () => {
    expect(clampKnob(10, 0, 40)).toEqual({ x: 10, y: 0 });
    const k = clampKnob(300, 400, 40);
    expect(Math.hypot(k.x, k.y)).toBeCloseTo(40);
    expect(k.x).toBeCloseTo(24);
  });
});
