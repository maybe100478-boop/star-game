// 캐릭터의 생김새. 플레이어가 고르는 값만 담아요.
// 같은 생김새로 평소 모습(daily)과 무대 모습(stage)을 모두 그려요.

export const SKINS = ["#ffe0c7", "#f5c9a6", "#dfa57c", "#b97852"] as const;
export const HAIR_COLORS = ["#2a2230", "#5a3a2c", "#8b5a3c", "#c79a5b", "#9e9aa6"] as const;
export const OUTFIT_COLORS = ["#7fa7d9", "#e59a6f", "#8fbf87", "#c79ad9", "#e7c75b"] as const;

export const FACES = ["round", "long"] as const;
export const HAIRS = ["short", "bob", "long", "ponytail", "curly"] as const;
export const EYES = ["round", "sleepy", "sharp"] as const;
export const BROWS = ["thin", "thick"] as const;
export const MOUTHS = ["smile", "small"] as const;
export const OUTFITS = ["hoodie", "tracksuit", "overall"] as const;
export const AGES = [20, 40, 60] as const;

export type Look = {
  skin: number;          // SKINS의 몇 번째인지
  face: (typeof FACES)[number];
  hair: (typeof HAIRS)[number];
  hairColor: number;     // HAIR_COLORS의 몇 번째인지
  eyes: (typeof EYES)[number];
  brows: (typeof BROWS)[number];
  mouth: (typeof MOUTHS)[number];
  outfit: (typeof OUTFITS)[number];
  outfitColor: number;   // OUTFIT_COLORS의 몇 번째인지
  age: (typeof AGES)[number];
  freckles: boolean;
  glasses: boolean;
};

export const DEFAULT_LOOK: Look = {
  skin: 1, face: "round", hair: "bob", hairColor: 1, eyes: "round", brows: "thick",
  mouth: "smile", outfit: "hoodie", outfitColor: 0, age: 20, freckles: true, glasses: false
};

const pick = <T>(list: readonly T[], random: () => number): T => list[Math.floor(random() * list.length)];

export function randomLook(random: () => number = Math.random): Look {
  return {
    skin: Math.floor(random() * SKINS.length),
    face: pick(FACES, random),
    hair: pick(HAIRS, random),
    hairColor: Math.floor(random() * HAIR_COLORS.length),
    eyes: pick(EYES, random),
    brows: pick(BROWS, random),
    mouth: pick(MOUTHS, random),
    outfit: pick(OUTFITS, random),
    outfitColor: Math.floor(random() * OUTFIT_COLORS.length),
    age: pick(AGES, random),
    freckles: random() < 0.5,
    glasses: random() < 0.3
  };
}
