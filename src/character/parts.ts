import { HAIR_COLORS, OUTFIT_COLORS, SKINS, type Look } from "./look";

/*
 * 파츠 규격 (나중에 실제 그림으로 바꿀 때도 이 규격을 지켜요)
 * - 모든 파츠는 같은 크기의 판(가로 256, 세로 384) 위에 그려요.
 * - 얼굴 가운데는 (128, 150), 발끝은 (128, 372)에 맞춰요.
 * - 아래 순서대로 겹쳐요. 앞 번호가 뒤에 깔려요.
 */
export const RIG = { width: 256, height: 384 } as const;
export const LAYER_ORDER = [
  "hairBack", "body", "outfit", "head", "makeup", "eyes", "brows",
  "nose", "mouth", "hairFront", "accessory", "effect"
] as const;
export type LayerName = (typeof LAYER_ORDER)[number];
export type Mode = "daily" | "stage";

const INK = "#3a2833";

// 색을 조금 밝게 하거나 어둡게 해요 (-1 ~ 1)
export function shade(hex: string, amount: number): string {
  const n = parseInt(hex.slice(1), 16);
  const mix = (c: number) => Math.round(amount < 0 ? c * (1 + amount) : c + (255 - c) * amount);
  const r = mix(n >> 16), g = mix((n >> 8) & 255), b = mix(n & 255);
  return "#" + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
}

const FACE_PATH = {
  round: "M70 132C70 76 186 76 186 132C186 184 160 214 128 216C96 214 70 184 70 132Z",
  long: "M74 130C74 72 182 72 182 130C182 192 156 226 128 228C100 226 74 192 74 130Z"
};

function hairBack(look: Look, color: string): string {
  const dark = shade(color, -0.25);
  switch (look.hair) {
    case "bob": return `<path d="M60 134C52 58 204 58 196 134L200 204Q176 220 160 200H96Q80 220 56 204Z" fill="${dark}"/>`;
    case "long": return `<path d="M62 130C54 56 202 56 194 130L206 292Q184 306 166 290H90Q72 306 50 292Z" fill="${dark}"/>`;
    case "ponytail": return `<ellipse cx="128" cy="124" rx="64" ry="62" fill="${dark}"/><path d="M174 96Q238 104 222 214Q214 262 232 290Q184 276 192 204Q198 142 168 114Z" fill="${dark}"/>`;
    case "curly": return [[72, 118], [70, 156], [80, 86], [104, 66], [128, 60], [152, 66], [176, 86], [186, 118], [186, 156], [76, 190], [180, 190]]
      .map(([x, y]) => `<circle cx="${x}" cy="${y}" r="26" fill="${dark}"/>`).join("");
    default: return `<path d="M68 140C58 66 198 66 188 140Z" fill="${dark}"/>`;
  }
}

function hairFront(look: Look, color: string, mode: Mode): string {
  const tuft = mode === "daily" ? `<path d="M126 70Q118 46 132 40Q128 56 140 62Z" fill="${color}"/>` : ""; // 못난이 시절의 삐친 머리
  const shine = mode === "stage" ? `<path d="M88 96Q106 76 132 74" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".55"/>` : "";
  let front: string;
  switch (look.hair) {
    case "bob": front = `<path d="M70 128C66 64 190 64 186 128L182 116Q128 102 74 116Z" fill="${color}"/>`; break;
    case "long":
    case "ponytail": front = `<path d="M70 132C64 62 192 60 186 134C178 102 152 86 130 90C114 110 92 118 70 132Z" fill="${color}"/>`; break;
    case "curly": front = [[84, 98], [104, 84], [128, 80], [152, 84], [172, 98]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="17" fill="${color}"/>`).join(""); break;
    default: front = `<path d="M70 124C68 66 188 66 186 124C178 100 160 94 148 106C134 92 102 98 70 124Z" fill="${color}"/>`;
  }
  return tuft + front + shine;
}

function eyes(look: Look, mode: Mode): string {
  const iris = "#4b3029";
  return [104, 152].map((x, i) => {
    const flip = i ? -1 : 1;
    let eye: string;
    if (look.eyes === "sleepy") eye = `<path d="M${x - 12} 150Q${x} 142 ${x + 12} 150Q${x} 160 ${x - 12} 150Z" fill="#fff"/><circle cx="${x}" cy="152" r="6.5" fill="${iris}"/><circle cx="${x + 2}" cy="150" r="2" fill="#fff"/><path d="M${x - 13} 149Q${x} 142 ${x + 13} 149" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`;
    else if (look.eyes === "sharp") eye = `<path d="M${x - 13 * flip} 153Q${x} 138 ${x + 13 * flip} 146Q${x} 160 ${x - 13 * flip} 153Z" fill="#fff"/><circle cx="${x}" cy="150" r="6.5" fill="${iris}"/><circle cx="${x + 2}" cy="147" r="2" fill="#fff"/><path d="M${x - 13 * flip} 152Q${x} 137 ${x + 14 * flip} 145" fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round"/>`;
    else eye = `<ellipse cx="${x}" cy="150" rx="11" ry="12" fill="#fff"/><circle cx="${x}" cy="152" r="8" fill="${iris}"/><circle cx="${x}" cy="152" r="4" fill="#20161c"/><circle cx="${x + 3}" cy="148" r="3" fill="#fff"/><path d="M${x - 12} 146Q${x} 134 ${x + 12} 146" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>`;
    // 무대에서는 속눈썹과 아이라인이 생겨요
    const lash = mode === "stage" ? `<path d="M${x + 11 * flip} 145l${7 * flip} -5M${x + 8 * flip} 141l${5 * flip} -6M${x - 2 * flip} 138l${1 * flip} -6" stroke="${INK}" stroke-width="2.5" stroke-linecap="round"/>` : "";
    return eye + lash;
  }).join("");
}

function outfit(look: Look, mode: Mode): string {
  const base = OUTFIT_COLORS[look.outfitColor], dark = shade(base, -0.3), light = shade(base, 0.45);
  const shoes = `<ellipse cx="106" cy="366" rx="20" ry="9" fill="${mode === "stage" ? "#fff" : "#5b5560"}"/><ellipse cx="150" cy="366" rx="20" ry="9" fill="${mode === "stage" ? "#fff" : "#5b5560"}"/>`;
  if (mode === "stage") {
    // 평소 옷 색을 살린 반짝이는 무대 의상
    const sparkle = Array.from({ length: 14 }, (_, i) => `<circle cx="${90 + (i * 37) % 76}" cy="${244 + (i * 23) % 74}" r="${1.5 + (i % 3)}" fill="#fff6c2"/>`).join("");
    return `<path d="M84 318H172L168 362H134L128 330L122 362H88Z" fill="${shade(base, -0.45)}"/>${shoes}
      <path d="M90 238Q128 222 166 238L180 322H76Z" fill="${base}"/><path d="M112 232L128 290L144 232Z" fill="#fff"/>
      <path d="M76 238Q90 228 104 238L96 252H70Z" fill="#ffd35a"/><path d="M180 238Q166 228 152 238L160 252H186Z" fill="#ffd35a"/>
      <path d="M90 244L68 304H88L102 264Z" fill="${base}"/><path d="M166 244L188 304H168L154 264Z" fill="${base}"/>${sparkle}`;
  }
  const pants = `<path d="M84 318H172L166 362H134L128 334L122 362H90Z" fill="#4c5468"/>`;
  const sleeves = `<path d="M90 240L70 306H90L102 262Z" fill="${base}"/><path d="M166 240L186 306H166L154 262Z" fill="${base}"/>`;
  if (look.outfit === "tracksuit") return pants + shoes + sleeves + `<path d="M88 238Q128 224 168 238L178 322H78Z" fill="${base}"/><path d="M128 232V322" stroke="${dark}" stroke-width="3"/><path d="M90 242L72 304M166 242L184 304" stroke="#fff" stroke-width="4"/>`;
  if (look.outfit === "overall") return pants.replace("#4c5468", base) + shoes + `<path d="M88 238Q128 226 168 238L176 322H80Z" fill="#fff4e6"/><path d="M90 240L70 306H90L102 262Z" fill="#fff4e6"/><path d="M166 240L186 306H166L154 262Z" fill="#fff4e6"/><path d="M98 268H158L162 322H94Z" fill="${base}"/><path d="M100 268L96 236M156 268L160 236" stroke="${base}" stroke-width="8"/><circle cx="104" cy="272" r="4" fill="${light}"/><circle cx="152" cy="272" r="4" fill="${light}"/>`;
  return pants + shoes + sleeves + `<path d="M86 238Q128 222 170 238L178 322H78Z" fill="${base}"/><path d="M100 232Q128 252 156 232Q150 220 128 222Q106 220 100 232Z" fill="${dark}"/><path d="M106 292H150V314H106Z" fill="${dark}" opacity=".45"/><path d="M118 238V262M138 238V262" stroke="#fff" stroke-width="2.5" stroke-linecap="round"/>`;
}

// 파츠 하나하나를 만들어요. 평소(daily)와 무대(stage)에서 생김새 파츠는 같고, 꾸밈만 달라요
export function buildLayers(look: Look, mode: Mode): Record<LayerName, string> {
  const skin = SKINS[look.skin], hair = HAIR_COLORS[look.hairColor], skinDark = shade(skin, -0.18);
  const lip = mode === "stage" ? "#d8344f" : "#b95d5d";
  const wrinkles = look.age >= 40 ? `<g fill="none" stroke="${skinDark}" stroke-width="2.4" stroke-linecap="round" opacity="${look.age >= 60 ? 1 : 0.55}"><path d="M108 170Q102 182 108 192M148 170Q154 182 148 192"/>${look.age >= 60 ? `<path d="M106 112Q128 106 150 112M86 150l-6 4M170 150l6 4"/>` : ""}</g>` : "";
  const freckles = look.freckles && mode === "daily" ? [[96, 170], [104, 174], [100, 166], [156, 170], [150, 174], [154, 166]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.8" fill="${shade(skin, -0.35)}"/>`).join("") : "";
  const blush = mode === "stage" ? `<ellipse cx="94" cy="172" rx="13" ry="7" fill="#ff7d93" opacity=".45"/><ellipse cx="162" cy="172" rx="13" ry="7" fill="#ff7d93" opacity=".45"/><ellipse cx="104" cy="140" rx="15" ry="6" fill="#c47bd8" opacity=".35"/><ellipse cx="152" cy="140" rx="15" ry="6" fill="#c47bd8" opacity=".35"/>` : "";
  const mouth = look.mouth === "smile"
    ? mode === "stage" ? `<path d="M112 184Q128 188 144 184Q140 202 128 202Q116 202 112 184Z" fill="${lip}"/><path d="M116 186Q128 189 140 186L138 191H118Z" fill="#fff"/>` : `<path d="M116 186Q128 196 140 186" fill="none" stroke="${lip}" stroke-width="3.5" stroke-linecap="round"/>`
    : `<path d="M121 190Q128 ${mode === "stage" ? 197 : 194} 135 190" fill="${mode === "stage" ? lip : "none"}" stroke="${lip}" stroke-width="3.5" stroke-linecap="round"/>`;
  const browY = 126, browW = look.brows === "thick" ? 6 : 3;
  const sparkles = mode === "stage" ? [[40, 70, 9], [222, 110, 7], [30, 240, 6], [224, 260, 8]].map(([x, y, r]) => `<path d="M${x} ${y - r}L${x + r * 0.3} ${y - r * 0.3}L${x + r} ${y}L${x + r * 0.3} ${y + r * 0.3}L${x} ${y + r}L${x - r * 0.3} ${y + r * 0.3}L${x - r} ${y}L${x - r * 0.3} ${y - r * 0.3}Z" fill="#fff3a8"/>`).join("") + `<path d="M168 262L186 318" stroke="#3a3646" stroke-width="6" stroke-linecap="round"/><rect x="158" y="244" width="18" height="26" rx="9" fill="#4a4558" transform="rotate(-18 167 257)"/>` : "";
  return {
    hairBack: hairBack(look, hair),
    body: `<path d="M116 200V238H140V200Z" fill="${skin}"/><path d="M116 214Q128 228 140 214V226Q128 236 116 226Z" fill="${skinDark}"/><circle cx="80" cy="310" r="10" fill="${skin}"/><circle cx="176" cy="310" r="10" fill="${skin}"/>`,
    outfit: outfit(look, mode),
    head: `<ellipse cx="72" cy="150" rx="9" ry="14" fill="${skinDark}"/><ellipse cx="184" cy="150" rx="9" ry="14" fill="${skinDark}"/><path d="${FACE_PATH[look.face]}" fill="${skin}"/>${wrinkles}`,
    makeup: blush + freckles,
    eyes: eyes(look, mode),
    brows: `<path d="M90 ${browY}Q104 ${browY - 7} 118 ${browY - 2}M138 ${browY - 2}Q152 ${browY - 7} 166 ${browY}" fill="none" stroke="${shade(hair, -0.1)}" stroke-width="${browW}" stroke-linecap="round"/>`,
    nose: `<path d="M129 160L125 172Q128 175 132 173" fill="none" stroke="${skinDark}" stroke-width="3" stroke-linecap="round"/>`,
    mouth,
    hairFront: hairFront(look, hair, mode) + (mode === "stage" ? `<path d="M178 92l6 -12 6 12 -12 -8h12Z" fill="#ffd35a"/>` : ""),
    accessory: look.glasses ? `<g fill="#fff" fill-opacity=".18" stroke="${INK}" stroke-width="3"><rect x="88" y="136" width="32" height="28" rx="10"/><rect x="136" y="136" width="32" height="28" rx="10"/><path d="M120 148h16"/></g>` : "",
    effect: sparkles
  };
}

// 파츠를 순서대로 겹쳐 SVG 그림 한 장으로 만들어요
export function characterSvg(look: Look, mode: Mode, scale = 1): string {
  const layers = buildLayers(look, mode);
  const inside = LAYER_ORDER.map(name => `<g id="${name}">${layers[name]}</g>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${RIG.width * scale}" height="${RIG.height * scale}" viewBox="0 0 ${RIG.width} ${RIG.height}">${inside}</svg>`;
}
