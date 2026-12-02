import { DAY } from "../data/day";
import type { GameState } from "./day";
import type { TownMap } from "./townMap";

// 브라우저 저장소에 게임을 저장해요.
// version은 저장 형식의 번호예요. 형식이 바뀌면 숫자를 올리고, 예전 저장을 새 형식으로 옮겨요.
export const SAVE_KEY = "star-game-save";
export const SAVE_VERSION = 1;

type Storage = { getItem(key: string): string | null; setItem(key: string, value: string): void; removeItem(key: string): void };

export function saveGame(storage: Storage, state: GameState): boolean {
  try {
    storage.setItem(SAVE_KEY, JSON.stringify({ version: SAVE_VERSION, state }));
    return true;
  } catch {
    return false; // 저장소가 꽉 찼거나 막혀 있어요
  }
}

// 저장된 게임을 읽어요. 없거나 망가졌으면 null
export function loadGame(storage: Storage, map: TownMap): GameState | null {
  let raw: unknown;
  try {
    raw = JSON.parse(storage.getItem(SAVE_KEY) ?? "null");
  } catch {
    return null;
  }
  if (!raw || typeof raw !== "object") return null;
  const { version, state } = raw as { version?: unknown; state?: Partial<GameState> };
  if (version !== SAVE_VERSION || !state) return null;
  const whole = (n: unknown): n is number => typeof n === "number" && Number.isInteger(n);
  if (!whole(state.day) || state.day < 1 || !whole(state.ap) || !whole(state.x) || !whole(state.y)) return null;
  // 지도가 바뀌어서 서 있던 칸에 갈 수 없게 되었으면 집에서 시작해요
  const home = map.place("home")!, inside = map.walkable(state.x, state.y);
  return { day: state.day, ap: Math.min(DAY.maxAp, Math.max(1, state.ap)), x: inside ? state.x : home.x, y: inside ? state.y : home.y };
}

export function clearSave(storage: Storage) {
  try { storage.removeItem(SAVE_KEY); } catch { /* 지울 수 없어도 괜찮아요 */ }
}
