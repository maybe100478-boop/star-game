import { DAY, PLACE_NAMES } from "../data/day";
import { isNight, type GameState } from "../rules/day";
import type { Dir } from "../rules/townMap";
import type { TownScene } from "../scenes/TownScene";

// 게임 화면 위에 겹치는 글자와 버튼. 한 손으로 쓰기 쉽게 누르는 것은 모두 아래쪽에 둬요
const $ = (id: string) => document.getElementById(id)!;

export function startHud(town: TownScene, save: (state: GameState) => void) {
  $("hud").hidden = false;
  let toastTimer = 0;
  const toast = (text: string) => {
    const box = $("toast");
    box.textContent = text;
    box.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => { box.hidden = true; }, 2200);
  };

  const show = (state: GameState) => {
    const night = isNight(state);
    $("day").textContent = `${state.day}일째 ${night ? "밤" : "낮"}`;
    $("sky").textContent = night ? "🌙" : "☀️";
    $("ap-fill").style.width = `${state.ap}%`;
    $("ap-text").textContent = `${state.ap}%`;
    $("ap").setAttribute("aria-valuenow", String(state.ap));
    document.body.classList.toggle("night", night);
    $("bed").hidden = true;
    save(state);
  };

  town.events.on("state", show);
  town.events.on("message", toast);
  town.events.on("arrive", (name: string) => {
    if (name === "home") { $("bed").hidden = false; return; }
    toast(`${PLACE_NAMES[name] ?? name}: 2단계에서 문을 열어요`);
  });
  // 잠든 화면을 잠깐 보여준 뒤 아침으로 넘어가요
  town.events.on("sleep", ({ text, state }: { text: string; state: GameState }) => {
    $("bed").hidden = true;
    $("sleep-text").textContent = text;
    $("sleep-day").textContent = `${state.day}일째 아침이에요`;
    $("sleep").hidden = false;
    save(state);
    window.setTimeout(() => { $("sleep").hidden = true; town.wakeUp(); }, 1600);
  });

  $("bed").addEventListener("click", () => town.sleepNow());
  $("go-home").addEventListener("click", () => town.walkHome());

  // 방향 버튼: 누르고 있는 동안 계속 걸어요
  document.querySelectorAll<HTMLButtonElement>("#pad [data-dir]").forEach(button => {
    const dir = button.dataset.dir as Dir;
    const stop = () => town.hold(null);
    button.addEventListener("pointerdown", e => { e.preventDefault(); button.setPointerCapture(e.pointerId); town.hold(dir); });
    button.addEventListener("pointerup", stop);
    button.addEventListener("pointercancel", stop);
    button.addEventListener("lostpointercapture", stop);
  });

  $("ap").setAttribute("aria-valuemax", String(DAY.maxAp));
  $("night-line").style.left = `${DAY.nightAt}%`;
  // 처음 상태를 바로 보여주고 저장해요 (이어서 하기, 새로 시작 모두)
  show(town.current);
}
