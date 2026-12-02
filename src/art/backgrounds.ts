import { buildLayers, LAYER_ORDER } from "../character/parts";
import type { Look } from "../character/look";

// 배경은 모두 가로 720, 세로 480 크기예요
export const SCENE = { width: 720, height: 480 } as const;

// 같은 무작위 값이 나오게 해서, 다시 그려도 배경이 바뀌지 않게 해요
function seeded(seed: number) {
  return () => (seed = (seed * 16807) % 2147483647) / 2147483647;
}
const svg = (inside: string) => `<svg xmlns="http://www.w3.org/2000/svg" width="${SCENE.width}" height="${SCENE.height}" viewBox="0 0 ${SCENE.width} ${SCENE.height}">${inside}</svg>`;

// 시골집 방. 벽의 액자 자리는 비워 두고, 액자는 따로 그려서 올려요
export function homeSvg(): string {
  const planks = Array.from({ length: 16 }, (_, i) => `<rect x="${i * 46}" y="0" width="44" height="330" fill="${i % 2 ? "#c9955f" : "#bd8a56"}"/>`).join("");
  return svg(`${planks}
    <rect x="0" y="330" width="720" height="150" fill="#9b6a43"/>${Array.from({ length: 8 }, (_, i) => `<path d="M0 ${340 + i * 18}H720" stroke="#8a5c39" stroke-width="2"/>`).join("")}
    <rect x="482" y="70" width="170" height="130" rx="6" fill="#6e4b33"/><rect x="494" y="82" width="146" height="106" fill="#9fd3e6"/><path d="M567 82V188M494 135H640" stroke="#6e4b33" stroke-width="8"/>
    <path d="M500 188Q530 160 560 188" fill="#7ab66b"/><circle cx="610" cy="110" r="14" fill="#fff6c2"/>
    <rect x="420" y="372" width="250" height="56" rx="16" fill="#e9d7c2"/><rect x="420" y="368" width="90" height="38" rx="14" fill="#fff8ee"/>
    <rect x="520" y="378" width="150" height="50" rx="12" fill="#d9707b"/><path d="M530 392H660M530 410H660" stroke="#e8909a" stroke-width="5"/>
    <rect x="60" y="360" width="140" height="18" rx="6" fill="#7b4f31"/><rect x="74" y="378" width="10" height="34" fill="#6b4329"/><rect x="176" y="378" width="10" height="34" fill="#6b4329"/>
    <ellipse cx="100" cy="352" rx="18" ry="8" fill="#fff"/><path d="M92 344q8-14 16 0" fill="#9b6a43"/>`);
}

// 꿈 액자: 무대에 선 내 캐릭터의 모습이 들어간 사진
export function dreamFrameSvg(look: Look): string {
  const layers = buildLayers(look, "stage");
  const person = LAYER_ORDER.map(name => layers[name]).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="200" viewBox="0 0 180 200"><rect width="180" height="200" rx="8" fill="#ffd35a"/><rect x="12" y="12" width="156" height="176" fill="#1c1640"/>
    <path d="M30 12L60 188H120L150 12Z" fill="#ffe7a8" opacity=".18"/>${Array.from({ length: 24 }, (_, i) => `<circle cx="${18 + (i * 29) % 146}" cy="${150 + (i * 13) % 34}" r="3" fill="${i % 3 ? "#7ff0d0" : "#ff7f96"}"/>`).join("")}
    <svg x="12" y="12" width="156" height="176" viewBox="40 60 176 200">${person}</svg><rect x="12" y="12" width="156" height="176" fill="none" stroke="#c8941e" stroke-width="4"/></svg>`;
}

// 동네: 위에서 내려다본 칸 지도. 가게 간판은 글자 대신 그림으로 표시해요
export function townSvg(): string {
  const random = seeded(11), tile = 48;
  let ground = "";
  for (let y = 0; y < 10; y++) for (let x = 0; x < 15; x++) {
    const road = y === 6 || x === 7;
    ground += `<rect x="${x * tile}" y="${y * tile}" width="${tile}" height="${tile}" fill="${road ? "#d8c7a4" : random() < 0.5 ? "#9ccf7c" : "#93c674"}" stroke="${road ? "#c9b58f" : "#8bbd6c"}"/>`;
  }
  const shop = (x: number, y: number, roof: string, icon: string) => `<rect x="${x}" y="${y + 30}" width="120" height="90" fill="#fff4e0" stroke="#8a6a4f" stroke-width="3"/><path d="M${x - 10} ${y + 34}L${x + 60} ${y - 10}L${x + 130} ${y + 34}Z" fill="${roof}"/><rect x="${x + 46}" y="${y + 80}" width="28" height="40" fill="#8a6a4f"/><circle cx="${x + 60}" cy="${y + 54}" r="18" fill="#fff"/>${icon}`;
  const cup = (x: number, y: number) => `<path d="M${x - 9} ${y - 6}H${x + 7}V${y + 6}Q${x + 7} ${y + 11} ${x + 2} ${y + 11}H${x - 4}Q${x - 9} ${y + 11} ${x - 9} ${y + 6}Z" fill="#a4623e"/><path d="M${x + 7} ${y - 2}q7 2 0 8" fill="none" stroke="#a4623e" stroke-width="3"/>`;
  const note = (x: number, y: number) => `<path d="M${x - 3} ${y + 8}V${y - 10}L${x + 9} ${y - 12}V${y + 4}" fill="none" stroke="#7650bd" stroke-width="4"/><circle cx="${x - 7}" cy="${y + 8}" r="5" fill="#7650bd"/><circle cx="${x + 5}" cy="${y + 4}" r="5" fill="#7650bd"/>`;
  const scissors = (x: number, y: number) => `<circle cx="${x - 6}" cy="${y + 7}" r="5" fill="none" stroke="#d9486f" stroke-width="3"/><circle cx="${x + 6}" cy="${y + 7}" r="5" fill="none" stroke="#d9486f" stroke-width="3"/><path d="M${x - 3} ${y + 3}L${x + 7} ${y - 11}M${x + 3} ${y + 3}L${x - 7} ${y - 11}" stroke="#7a7487" stroke-width="3"/>`;
  const trees = Array.from({ length: 7 }, (_, i) => { const x = 30 + i * 102 + (i > 3 ? 40 : 0), y = 420 + (i % 2) * 18; return `<circle cx="${x}" cy="${y}" r="22" fill="#4f9d5a"/><circle cx="${x - 6}" cy="${y - 6}" r="12" fill="#6fbb6c"/>`; }).join("");
  return svg(`${ground}${shop(40, 70, "#e0705a", cup(100, 124))}${shop(206, 70, "#6d8fd6", note(266, 124))}${shop(500, 70, "#ef8fb1", scissors(560, 124))}${trees}
    <rect x="560" y="330" width="96" height="70" fill="#d6c3a8" stroke="#8a6a4f" stroke-width="3"/><path d="M552 334L608 294L664 334Z" fill="#8f7559"/><rect x="596" y="360" width="22" height="40" fill="#6b4c36"/>`);
}

// 무대: 꽉 찬 경기장과 조명
export function stageSvg(): string {
  const random = seeded(29);
  const crowd = Array.from({ length: 220 }, () => { const x = random() * 720, y = 300 + random() * 170; return `<path d="M${x} ${y}l${random() * 6 - 3} -16" stroke="${random() < 0.7 ? "#7ff0d0" : "#ff8fb1"}" stroke-width="4" stroke-linecap="round"/>`; }).join("");
  return svg(`<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#140f33"/><stop offset="1" stop-color="#3a1f5c"/></linearGradient></defs>
    <rect width="720" height="480" fill="url(#sky)"/>${Array.from({ length: 40 }, () => `<circle cx="${random() * 720}" cy="${random() * 200}" r="${random() * 2 + 0.6}" fill="#fff" opacity=".7"/>`).join("")}
    <path d="M0 230Q360 150 720 230V300H0Z" fill="#2a1b46"/><g fill="#ffe7a8" opacity=".22"><path d="M140 0L260 360H380Z"/><path d="M580 0L460 360H340Z"/><path d="M360 0L300 360H420Z"/></g>
    <ellipse cx="360" cy="372" rx="230" ry="34" fill="#efe3f5"/><ellipse cx="360" cy="368" rx="200" ry="24" fill="#fff"/>${crowd}`);
}
