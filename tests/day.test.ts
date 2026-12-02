import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DAY } from "../src/data/day";
import { dirTo, isNight, newGame, sleep, step, type GameState } from "../src/rules/day";
import { loadGame, SAVE_KEY, saveGame } from "../src/rules/save";
import { TownMap, type Point, type TiledMap } from "../src/rules/townMap";

const raw = JSON.parse(readFileSync(new URL("../public/maps/town.json", import.meta.url), "utf8")) as TiledMap;
const map = new TownMap(raw);

// 시험용 저장소 (브라우저 저장소와 같은 모양)
function memory() {
  const data = new Map<string, string>();
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v), removeItem: (k: string) => void data.delete(k), data };
}

describe("동네 지도", () => {
  it("집, 가게 3곳, 공터와 골목이 있다", () => {
    expect(map.places.map(p => p.name).sort()).toEqual(["cafe", "home", "practice", "salon"]);
    expect(map.zones.map(z => z.kind).sort()).toEqual(["crime", "monster"]);
  });

  it("집에서 모든 장소와 구역까지 걸어갈 수 있다", () => {
    const home = map.place("home")!;
    const lengths: Record<string, number> = {};
    for (const p of map.places) {
      const path = map.findPath(home, p);
      expect(path, p.name).not.toBeNull();
      lengths[p.name] = path!.length;
    }
    for (const z of map.zones) {
      const path = map.findPath(home, { x: z.x, y: z.y });
      expect(path, z.name).not.toBeNull();
      lengths[z.name] = path!.length;
    }
    // 걸음 수 = 행동력(%). 하루 100% 안에 다녀올 수 있어야 해요
    for (const [name, n] of Object.entries(lengths)) expect(n * 2, name).toBeLessThan(DAY.maxAp);
    console.log("집에서 걸음 수:", lengths);
  });

  it("벽, 나무, 연못, 지도 밖으로는 갈 수 없다", () => {
    expect(map.walkable(0, 0)).toBe(false);   // 나무
    expect(map.walkable(2, 2)).toBe(false);   // 건물
    expect(map.walkable(12, 9)).toBe(false);  // 연못
    expect(map.walkable(-1, 5)).toBe(false);
    expect(map.walkable(99, 5)).toBe(false);
    expect(map.findPath(map.place("home")!, { x: 2, y: 2 })).toBeNull();
  });

  it("찾은 길은 한 칸씩 이어지고, 모두 지나갈 수 있는 칸이다", () => {
    const home = map.place("home")!, path = map.findPath(home, map.place("salon")!)!;
    let at: Point = home;
    for (const p of path) {
      expect(dirTo(at, p)).not.toBeNull();
      expect(map.walkable(p.x, p.y)).toBe(true);
      at = p;
    }
  });
});

describe("행동력과 하루", () => {
  const home = map.place("home")!;
  const walkDown = (s: GameState) => step(s, map, "down"); // 집 문 아래는 풀밭이에요

  it("한 칸 움직이면 행동력이 1% 줄어든다", () => {
    const r = walkDown(newGame(map));
    expect(r.kind).toBe("moved");
    expect(r.state.ap).toBe(DAY.maxAp - DAY.stepCost);
    expect(r.state.y).toBe(home.y + 1);
  });

  it("막힌 곳으로는 움직이지 않고, 행동력도 줄지 않는다", () => {
    const r = step(newGame(map), map, "up"); // 집 문 위는 건물
    expect(r.kind).toBe("blocked");
    expect(r.state.ap).toBe(DAY.maxAp);
  });

  it("행동력이 40% 이하가 되는 순간 밤이 된다", () => {
    const evening: GameState = { day: 1, ap: DAY.nightAt + 1, x: home.x, y: home.y };
    expect(isNight(evening)).toBe(false);
    const r = walkDown(evening);
    expect(r.kind === "moved" && r.becameNight).toBe(true);
    expect(isNight(r.state)).toBe(true);
    const later = step(r.state, map, "up");
    expect(later.kind === "moved" && later.becameNight).toBe(false);
  });

  it("행동력이 0이 되면 지쳐 잠들고, 다음 날 집에서 100%로 깬다", () => {
    const r = walkDown({ day: 3, ap: 1, x: home.x, y: home.y });
    expect(r.kind).toBe("slept");
    expect(r.state).toEqual({ day: 4, ap: DAY.maxAp, x: home.x, y: home.y });
  });

  it("집에서 일찍 자도 다음 날이 된다", () => {
    expect(sleep({ day: 1, ap: 72, x: 5, y: 5 }, map)).toEqual({ day: 2, ap: DAY.maxAp, x: home.x, y: home.y });
  });

  it("하루 동안 100칸을 걸으면 정확히 하루가 끝난다", () => {
    let s = newGame(map), steps = 0;
    while (s.day === 1) {
      const r = step(s, map, s.y === home.y ? "down" : "up"); // 집 앞을 왔다 갔다
      s = r.state;
      steps++;
    }
    expect(steps).toBe(DAY.maxAp / DAY.stepCost);
    expect(s.day).toBe(2);
  });
});

describe("저장하고 이어서 하기", () => {
  it("저장한 그대로 이어서 한다", () => {
    const box = memory(), state: GameState = { day: 5, ap: 37, x: 9, y: 7 };
    expect(saveGame(box, state)).toBe(true);
    expect(loadGame(box, map)).toEqual(state);
  });

  it("저장이 없거나 망가졌으면 이어서 할 수 없다", () => {
    const box = memory();
    expect(loadGame(box, map)).toBeNull();
    for (const bad of ["{", "null", "[]", '{"version":1}', '{"version":99,"state":{"day":1,"ap":5,"x":1,"y":1}}', '{"version":1,"state":{"day":"하루","ap":5,"x":1,"y":1}}']) {
      box.data.set(SAVE_KEY, bad);
      expect(loadGame(box, map), bad).toBeNull();
    }
  });

  it("지나갈 수 없는 칸에 저장되어 있으면 집에서 시작한다", () => {
    const box = memory(), home = map.place("home")!;
    box.data.set(SAVE_KEY, JSON.stringify({ version: 1, state: { day: 2, ap: 50, x: 2, y: 2 } }));
    expect(loadGame(box, map)).toEqual({ day: 2, ap: 50, x: home.x, y: home.y });
  });

  it("저장소를 쓸 수 없어도 멈추지 않는다", () => {
    const broken = { getItem: () => { throw new Error("막힘"); }, setItem: () => { throw new Error("꽉 참"); }, removeItem: () => {} };
    expect(saveGame(broken, newGame(map))).toBe(false);
    expect(loadGame(broken, map)).toBeNull(); // 읽을 수 없으면 저장이 없는 것으로 봐요
  });
});
