// Tiled에서 만든 동네 지도를 읽어서, 어디를 지나갈 수 있는지와 장소 위치를 알려줘요.
// 화면(Phaser) 없이도 쓸 수 있어서 시험하기 쉬워요.

export type Point = { x: number; y: number };
export type Dir = "up" | "down" | "left" | "right";
export type Place = { name: string; kind: string; x: number; y: number };
export type Zone = { name: string; kind: string; x: number; y: number; w: number; h: number };

export const DIRS: Record<Dir, Point> = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };

type TiledProperty = { name: string; value: unknown };
type TiledObject = { name: string; type?: string; class?: string; x: number; y: number; width: number; height: number };
type TiledLayer = { name: string; type: string; data?: number[]; objects?: TiledObject[] };
type TiledTileset = { firstgid: number; tiles?: { id: number; properties?: TiledProperty[] }[] };
export type TiledMap = { width: number; height: number; tilewidth: number; tileheight: number; layers: TiledLayer[]; tilesets: TiledTileset[] };

export class TownMap {
  readonly width: number;
  readonly height: number;
  readonly places: Place[];
  readonly zones: Zone[];
  private readonly blocked: boolean[];

  constructor(map: TiledMap) {
    this.width = map.width;
    this.height = map.height;
    const ground = map.layers.find(layer => layer.name === "ground" && layer.data);
    if (!ground?.data || ground.data.length !== map.width * map.height) throw new Error("지도에 ground 칸 레이어가 없거나 크기가 맞지 않아요");
    // 타일 설정에서 blocked(지나갈 수 없음) 표시가 된 타일 번호를 모아요
    const blockedIds = new Set<number>();
    for (const set of map.tilesets) for (const tile of set.tiles ?? []) {
      if (tile.properties?.some(p => p.name === "blocked" && p.value === true)) blockedIds.add(set.firstgid + tile.id);
    }
    this.blocked = ground.data.map(id => id === 0 || blockedIds.has(id));
    const objects = (name: string) => map.layers.find(layer => layer.name === name)?.objects ?? [];
    this.places = objects("places").map(o => ({ name: o.name, kind: o.type ?? o.class ?? "", x: Math.floor(o.x / map.tilewidth), y: Math.floor(o.y / map.tileheight) }));
    this.zones = objects("zones").map(o => ({ name: o.name, kind: o.type ?? o.class ?? "", x: Math.floor(o.x / map.tilewidth), y: Math.floor(o.y / map.tileheight), w: Math.round(o.width / map.tilewidth), h: Math.round(o.height / map.tileheight) }));
    if (!this.place("home")) throw new Error("지도에 home 장소가 없어요");
  }

  place(name: string): Place | undefined {
    return this.places.find(p => p.name === name);
  }

  placeAt(x: number, y: number): Place | undefined {
    return this.places.find(p => p.x === x && p.y === y);
  }

  zoneAt(x: number, y: number): Zone | undefined {
    return this.zones.find(z => x >= z.x && x < z.x + z.w && y >= z.y && y < z.y + z.h);
  }

  walkable(x: number, y: number): boolean {
    return x >= 0 && y >= 0 && x < this.width && y < this.height && !this.blocked[y * this.width + x];
  }

  // 가장 짧은 길을 찾아요. 시작 칸은 빼고, 도착 칸까지의 칸 목록을 돌려줘요. 갈 수 없으면 null
  findPath(from: Point, to: Point): Point[] | null {
    if (!this.walkable(to.x, to.y)) return null;
    if (from.x === to.x && from.y === to.y) return [];
    const came = new Map<number, number>(), start = from.y * this.width + from.x, goal = to.y * this.width + to.x;
    const queue = [start];
    came.set(start, -1);
    while (queue.length) {
      const at = queue.shift()!;
      if (at === goal) break;
      const x = at % this.width, y = (at - x) / this.width;
      for (const d of Object.values(DIRS)) {
        const nx = x + d.x, ny = y + d.y, next = ny * this.width + nx;
        if (this.walkable(nx, ny) && !came.has(next)) {
          came.set(next, at);
          queue.push(next);
        }
      }
    }
    if (!came.has(goal)) return null;
    const path: Point[] = [];
    for (let at = goal; at !== start; at = came.get(at)!) path.unshift({ x: at % this.width, y: Math.floor(at / this.width) });
    return path;
  }
}
