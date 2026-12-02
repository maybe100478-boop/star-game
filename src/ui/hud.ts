import { DAY, PLACE_NAMES } from "../data/day";
import { isNight, type GameState } from "../rules/day";
import type { Dir } from "../rules/townMap";
import type { TownScene } from "../scenes/TownScene";
import { clampKnob, stickDir } from "./stick";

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

  startStick(town);

  $("ap").setAttribute("aria-valuemax", String(DAY.maxAp));
  $("night-line").style.left = `${DAY.nightAt}%`;
  // 처음 상태를 바로 보여주고 저장해요 (이어서 하기, 새로 시작 모두)
  show(town.current);
}

// 동그란 조이스틱: 누른 채로 손가락을 밀면 그쪽으로 계속 걷고, 떼지 않고 방향을 바꿀 수 있어요
function startStick(town: TownScene) {
  const stick = $("stick"), knob = $("knob");
  let pointer: number | null = null;
  let dir: Dir | null = null;

  const moveTo = (e: PointerEvent) => {
    const box = stick.getBoundingClientRect();
    const dx = e.clientX - (box.left + box.width / 2);
    const dy = e.clientY - (box.top + box.height / 2);
    // 손잡이는 바깥 원 안에서만 움직여요 (손잡이 크기만큼 안쪽까지)
    const k = clampKnob(dx, dy, (box.width - knob.offsetWidth) / 2);
    knob.style.transform = `translate(${k.x}px, ${k.y}px)`;
    const next = stickDir(dx, dy, dir);
    if (next !== dir) {
      dir = next;
      stick.dataset.dir = dir ?? "";
      town.hold(dir);
    }
  };
  const release = (e: PointerEvent) => {
    if (e.pointerId !== pointer) return;
    pointer = null;
    dir = null;
    stick.dataset.dir = "";
    stick.classList.remove("active");
    knob.style.transform = "";
    town.hold(null);
  };

  stick.addEventListener("pointerdown", e => {
    if (pointer !== null) return;
    e.preventDefault();
    pointer = e.pointerId;
    stick.setPointerCapture(e.pointerId);
    stick.classList.add("active");
    moveTo(e);
  });
  stick.addEventListener("pointermove", e => { if (e.pointerId === pointer) moveTo(e); });
  stick.addEventListener("pointerup", release);
  stick.addEventListener("pointercancel", release);
  stick.addEventListener("lostpointercapture", release);
}
