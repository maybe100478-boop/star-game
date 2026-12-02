import { DAY } from "../data/day";
import { DIRS, type Dir, type TownMap } from "./townMap";

// 지금 게임 상태. 저장할 때 이 모양 그대로 저장해요
export type GameState = {
  day: number;   // 며칠째인지 (1부터)
  ap: number;    // 남은 행동력(%)
  x: number;     // 동네에서 서 있는 칸
  y: number;
};

export type StepResult =
  | { kind: "blocked"; state: GameState }                       // 벽이나 나무라서 못 감
  | { kind: "moved"; state: GameState; becameNight: boolean }   // 한 칸 이동함
  | { kind: "slept"; state: GameState; reason: "tired" };       // 행동력을 다 써서 잠듦

export function newGame(map: TownMap): GameState {
  const home = map.place("home")!;
  return { day: 1, ap: DAY.maxAp, x: home.x, y: home.y };
}

export const isNight = (state: GameState) => state.ap <= DAY.nightAt;

// 잠을 자면 다음 날 아침, 집에서 행동력 100%로 시작해요
export function sleep(state: GameState, map: TownMap): GameState {
  const home = map.place("home")!;
  return { day: state.day + 1, ap: DAY.maxAp, x: home.x, y: home.y };
}

// 한 칸 움직여요. 행동력이 0이 되면 그 자리에서 지쳐 잠들어요
export function step(state: GameState, map: TownMap, dir: Dir): StepResult {
  const d = DIRS[dir], x = state.x + d.x, y = state.y + d.y;
  if (!map.walkable(x, y) || state.ap <= 0) return { kind: "blocked", state };
  const ap = Math.max(0, state.ap - DAY.stepCost);
  const moved = { ...state, ap, x, y };
  if (ap === 0) return { kind: "slept", state: sleep(moved, map), reason: "tired" };
  return { kind: "moved", state: moved, becameNight: !isNight(state) && isNight(moved) };
}

// 옆 칸으로 가는 방향을 알려줘요 (길 찾기 결과를 한 칸씩 걸을 때 써요)
export function dirTo(from: { x: number; y: number }, to: { x: number; y: number }): Dir | null {
  for (const [name, d] of Object.entries(DIRS) as [Dir, { x: number; y: number }][]) {
    if (from.x + d.x === to.x && from.y + d.y === to.y) return name;
  }
  return null;
}
