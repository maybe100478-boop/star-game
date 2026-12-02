import Phaser from "phaser";
import "./style.css";
import { ArtTestScene } from "./scenes/ArtTestScene";
import { AGES, BROWS, EYES, FACES, HAIR_COLORS, HAIRS, MOUTHS, OUTFIT_COLORS, OUTFITS, randomLook, SKINS, DEFAULT_LOOK, type Look } from "./character/look";

// 0단계: 빈 게임 화면(시작 화면)과 그림 시안
const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: "game",
  backgroundColor: "#2c1a33",
  scale: { mode: Phaser.Scale.RESIZE, width: "100%", height: "100%" },
  scene: []
});

// 주소 끝에 ?debug 를 붙이면 개발자 도구에서 게임 상태를 볼 수 있어요
if (new URLSearchParams(location.search).has("debug")) Object.assign(window, { game });

const $ = (id: string) => document.getElementById(id)!;
let look: Look = { ...DEFAULT_LOOK };

// Phaser 4.2.1은 게임 칸 크기가 바뀐 것을 알아도 그림판을 다시 맞추지 않을 때가 있어요.
// 그래서 게임 칸 크기가 바뀔 때마다 직접 다시 맞추게 해요.
new ResizeObserver(() => {
  game.scale.getParentBounds();
  game.scale.refresh();
}).observe($("game"));

// 시작 화면에서 그림 시안으로 넘어가요.
// 생김새 메뉴는 처음부터 자리를 잡고 있어서, 넘어갈 때 게임 칸 크기가 바뀌지 않아요
$("start").addEventListener("click", () => {
  $("title").hidden = true;
  if (!game.scene.getScene("art-test")) game.scene.add("art-test", ArtTestScene, true);
});

// 생김새를 고르는 버튼들. 색은 동그라미로, 모양은 짧은 이름으로 보여줘요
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
  const box = $("choices");
  box.replaceChildren(...CHOICES.map(choice => {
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
      button.addEventListener("click", () => change({ ...look, [choice.key]: value }));
      row.append(button);
    });
    return row;
  }));
}

function change(next: Look) {
  look = next;
  drawChoices();
  const scene = game.scene.getScene("art-test") as ArtTestScene | null;
  scene?.setLook(look);
}

$("random").addEventListener("click", () => change(randomLook()));
game.events.on("art-ready", () => (game.scene.getScene("art-test") as ArtTestScene).setLook(look));
drawChoices();
