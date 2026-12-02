import Phaser from "phaser";
import "./style.css";
import { ArtTestScene } from "./scenes/ArtTestScene";
import { TownScene } from "./scenes/TownScene";
import { startHud } from "./ui/hud";
import { newGame, type GameState } from "./rules/day";
import { clearSave, loadGame, saveGame } from "./rules/save";
import { TownMap, type TiledMap } from "./rules/townMap";
import { AGES, BROWS, EYES, FACES, HAIR_COLORS, HAIRS, MOUTHS, OUTFIT_COLORS, OUTFITS, randomLook, SKINS, DEFAULT_LOOK, type Look } from "./character/look";

const params = new URLSearchParams(location.search);
const artMode = params.has("art"); // 주소 끝에 ?art 를 붙이면 0단계 그림 시안을 볼 수 있어요

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: "game",
  backgroundColor: "#2c1a33",
  scale: { mode: Phaser.Scale.RESIZE, width: "100%", height: "100%" },
  scene: []
});

// 주소 끝에 ?debug 를 붙이면 개발자 도구에서 게임 상태를 볼 수 있어요
if (params.has("debug")) Object.assign(window, { game });

const $ = (id: string) => document.getElementById(id)!;

// Phaser 4.2.1은 게임 칸 크기가 바뀐 것을 알아도 그림판을 다시 맞추지 않을 때가 있어요.
// 그래서 게임 칸 크기가 바뀔 때마다 직접 다시 맞추게 해요.
new ResizeObserver(() => {
  game.scale.getParentBounds();
  game.scale.refresh();
}).observe($("game"));

/* ========== 1단계: 네모 동네 ========== */
const store = (() => { try { return window.localStorage; } catch { return null; } })();
const save = (state: GameState) => { if (store && !saveGame(store, state)) console.warn("저장하지 못했어요"); };

// 지도를 먼저 읽어야 저장된 게임이 올바른지 확인할 수 있어요
async function readMap(): Promise<TownMap> {
  const answer = await fetch("maps/town.json");
  return new TownMap(await answer.json() as TiledMap);
}

function play(state: GameState) {
  $("title").hidden = true;
  game.scene.add("town", TownScene, true, { state });
  const town = game.scene.getScene("town") as TownScene;
  town.events.once("create", () => startHud(town, save));
}

async function showTitle() {
  const map = await readMap();
  const saved = store ? loadGame(store, map) : null;
  $("start").textContent = "새로 시작";
  $("continue").hidden = !saved;
  if (saved) $("continue").textContent = `이어서 하기 (${saved.day}일째)`;
  $("continue").addEventListener("click", () => saved && play(saved));
  // 저장이 있으면 한 번 더 눌러야 새로 시작해요 (실수로 지우지 않게)
  let sure = !saved;
  $("start").addEventListener("click", () => {
    if (!sure) { sure = true; $("start").textContent = "한 번 더 누르면 기록을 지우고 새로 시작해요"; return; }
    if (store) clearSave(store);
    play(newGame(map));
  });
}

/* ========== 0단계: 그림 시안 (?art) ========== */
let look: Look = { ...DEFAULT_LOOK };
type Choice = { key: keyof Look; name: string; values: readonly (string | number | boolean)[]; labels?: string[]; colors?: readonly string[] };
const CHOICES: Choice[] = [
  { key: "skin", name: "피부", values: SKINS.map((_, i) => i), colors: SKINS },
  { key: "hairColor", name: "머리색", values: HAIR_COLORS.map((_, i) => i), colors: HAIR_COLORS },
  { key: "hair", name: "머리", values: HAIRS, labels: ["짧게", "단발", "긴 머리", "묶음", "곱슬"] },
  { key: "face", name: "얼굴", values: FACES, labels: ["둥근", "갸름"] },
  { key: "eyes", name: "눈", values: EYES, labels: ["동글", "졸린", "또렷"] },
  { key: "brows", name: "눈썹", values: BROWS, labels: ["얇게", "진하게"] },
  { key: "mouth", name: "입", values: MOUTHS, labels: ["웃음", "작게"] },
  { key: "outfit", name: "옷", values: OUTFITS, labels: ["후드", "추리닝", "멜빵"] },
  { key: "outfitColor", name: "옷 색", values: OUTFIT_COLORS.map((_, i) => i), colors: OUTFIT_COLORS },
  { key: "age", name: "나이", values: AGES, labels: ["20대", "40대", "60대"] },
  { key: "freckles", name: "주근깨", values: [true, false], labels: ["있음", "없음"] },
  { key: "glasses", name: "안경", values: [true, false], labels: ["씀", "안 씀"] }
];

function drawChoices() {
  $("choices").replaceChildren(...CHOICES.map(choice => {
    const row = document.createElement("div");
    row.className = "row";
    const name = document.createElement("span");
    name.textContent = choice.name;
    row.append(name);
    choice.values.forEach((value, i) => {
      const button = document.createElement("button");
      button.type = "button";
      button.setAttribute("aria-pressed", String(look[choice.key] === value));
      if (choice.colors) {
        button.className = "swatch";
        button.style.background = choice.colors[i];
        button.setAttribute("aria-label", `${choice.name} ${i + 1}`);
      } else button.textContent = choice.labels![i];
      button.addEventListener("click", () => changeLook({ ...look, [choice.key]: value }));
      row.append(button);
    });
    return row;
  }));
}

function changeLook(next: Look) {
  look = next;
  drawChoices();
  (game.scene.getScene("art-test") as ArtTestScene | null)?.setLook(look);
}

function showArt() {
  $("art").hidden = false;
  $("title").hidden = true;
  drawChoices();
  $("random").addEventListener("click", () => changeLook(randomLook()));
  game.events.on("art-ready", () => (game.scene.getScene("art-test") as ArtTestScene).setLook(look));
  game.scene.add("art-test", ArtTestScene, true);
}

if (artMode) showArt();
else showTitle().catch(() => { $("title-note").textContent = "동네 지도를 불러오지 못했어요. 새로고침해 주세요."; });
