import Phaser from "phaser";
import { DAY, PLACE_NAMES } from "../data/day";
import { dirTo, isNight, sleep, step, type GameState } from "../rules/day";
import { TownMap, type Dir, type Point, type TiledMap } from "../rules/townMap";

// 동네 화면. 규칙 계산은 rules 폴더에 맡기고, 여기서는 그리기와 조작만 해요.
// 바깥(HUD)과는 이벤트로 이야기해요: "state" 상태가 바뀜, "message" 알림, "arrive" 장소 도착

const TILE = 32;

export class TownScene extends Phaser.Scene {
  private map!: TownMap;
  private state!: GameState;
  private player!: Phaser.GameObjects.Container;
  private night!: Phaser.GameObjects.Rectangle;
  private windows!: Phaser.GameObjects.Container; // 밤에 불이 켜지는 창문
  private marker!: Phaser.GameObjects.Rectangle;
  private walking = false;
  private route: Point[] = [];   // 누른 칸까지 남은 길
  private held: Dir | null = null; // 방향 버튼을 누르고 있는 방향
  private keys?: Record<Dir, Phaser.Input.Keyboard.Key[]>;

  constructor() {
    super("town");
  }

  init(data: { state: GameState }) {
    this.state = data.state;
    this.walking = false;
    this.route = [];
    this.held = null;
  }

  preload() {
    this.load.image("town-shapes", "tiles/town-shapes.png");
    this.load.tilemapTiledJSON("town", "maps/town.json");
  }

  create() {
    this.map = new TownMap(this.cache.tilemap.get("town").data as TiledMap);
    const tiled = this.make.tilemap({ key: "town" });
    tiled.createLayer("ground", tiled.addTilesetImage("town-shapes", "town-shapes")!, 0, 0);
    this.drawSigns();
    this.drawPlayer();
    this.drawNight();
    this.marker = this.add.rectangle(0, 0, TILE - 4, TILE - 4).setStrokeStyle(3, 0xffffff).setOrigin(0).setVisible(false).setDepth(5);

    const cam = this.cameras.main;
    cam.setBounds(0, 0, this.map.width * TILE, this.map.height * TILE);
    cam.startFollow(this.player, true, 0.2, 0.2);
    this.scale.on("resize", this.fitCamera, this);
    this.fitCamera();

    // 키보드: 방향키 또는 W, A, S, D. 누르고 있으면 계속 걸어요
    const kb = this.input.keyboard;
    if (kb) {
      const k = (code: number) => kb.addKey(code);
      const C = Phaser.Input.Keyboard.KeyCodes;
      this.keys = { up: [k(C.UP), k(C.W)], down: [k(C.DOWN), k(C.S)], left: [k(C.LEFT), k(C.A)], right: [k(C.RIGHT), k(C.D)] };
    }

    // 화면의 칸을 누르면 그 칸까지 걸어가요. 끌어서 움직인 것은 누른 것으로 보지 않아요
    this.input.on("pointerup", (p: Phaser.Input.Pointer) => {
      if (p.getDistance() > 12) return;
      const x = Math.floor(p.worldX / TILE), y = Math.floor(p.worldY / TILE);
      this.walkTo({ x, y });
    });

    this.applyNight(false);
    this.events.emit("state", this.state);
    this.scale.on("resize", () => this.night.setSize(this.scale.width, this.scale.height));
  }

  // 빈 곳 없이 지도로 화면을 꽉 채워요. 화면 밖의 부분은 캐릭터를 따라 움직이며 보여요
  private fitCamera() {
    const { width, height } = this.scale;
    this.cameras.main.setZoom(Math.max(width / (this.map.width * TILE), height / (this.map.height * TILE)));
    this.night?.setSize(width, height);
  }

  // 지금 게임 상태 (HUD가 처음 그릴 때 써요)
  get current(): GameState {
    return this.state;
  }

  private drawSigns() {
    const style = { fontFamily: "Noto Sans KR, sans-serif", fontSize: "13px", fontStyle: "bold", color: "#2c1a33", backgroundColor: "#fff8f0", padding: { x: 4, y: 2 } };
    for (const place of this.map.places) {
      this.add.text(place.x * TILE + TILE / 2, place.y * TILE - 2, PLACE_NAMES[place.name] ?? place.name, style).setOrigin(0.5, 1).setDepth(3).setResolution(2);
    }
    // 3단계에서 밤에 무언가를 만날 구역. 지금은 이름만 보여줘요
    for (const zone of this.map.zones) {
      const name = zone.kind === "monster" ? "공터" : "골목";
      this.add.rectangle(zone.x * TILE, zone.y * TILE, zone.w * TILE, zone.h * TILE).setOrigin(0).setStrokeStyle(2, 0xffffff, 0.6);
      this.add.text(zone.x * TILE + 4, zone.y * TILE + 4, name, { ...style, backgroundColor: "#00000055", color: "#ffffff" }).setDepth(3).setResolution(2);
    }
  }

  // 1단계는 그림 없이 도형으로: 동그란 몸, 눈, 바라보는 방향
  private drawPlayer() {
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.2).fillEllipse(0, 11, 22, 8);
    g.fillStyle(0xe0526f).fillCircle(0, 0, 12);
    g.fillStyle(0xffffff).fillCircle(-4, -3, 3.5).fillCircle(4, -3, 3.5);
    g.fillStyle(0x2c1a33).fillCircle(-4, -2, 1.8).fillCircle(4, -2, 1.8);
    this.player = this.add.container(this.state.x * TILE + TILE / 2, this.state.y * TILE + TILE / 2, [g]).setDepth(4);
  }

  // 밤이면 화면 전체를 어둡게 덮고, 창문에 불을 켜요
  private drawNight() {
    this.night = this.add.rectangle(0, 0, this.scale.width, this.scale.height, 0x0b1033, 0).setOrigin(0).setScrollFactor(0).setDepth(10);
    const glow: Phaser.GameObjects.Rectangle[] = [];
    // 건물은 문 양옆으로 한 칸씩 넓어요. 양쪽 칸에 창문을 하나씩 켜요
    for (const place of this.map.places) for (const side of [-1, 1]) {
      glow.push(this.add.rectangle((place.x + side) * TILE + TILE / 2, place.y * TILE + 12, 12, 10, 0xffd35a));
    }
    this.windows = this.add.container(0, 0, glow).setDepth(11).setAlpha(0);
  }

  private applyNight(animate: boolean) {
    const night = isNight(this.state), duration = animate ? 900 : 0;
    this.tweens.add({ targets: this.night, fillAlpha: night ? 0.5 : 0, duration });
    this.tweens.add({ targets: this.windows, alpha: night ? 1 : 0, duration });
  }

  // 방향 버튼을 누르기 시작하거나 뗐을 때 (HUD에서 불러요)
  hold(dir: Dir | null) {
    this.held = dir;
    if (dir) this.route = [];
  }

  // 누른 칸까지 길을 찾아 걸어가요
  walkTo(target: Point) {
    const path = this.map.findPath({ x: this.state.x, y: this.state.y }, target);
    if (!path) { this.events.emit("message", "그곳으로는 갈 수 없어요"); return; }
    this.route = path;
    this.marker.setPosition(target.x * TILE + 2, target.y * TILE + 2).setVisible(path.length > 0);
  }

  walkHome() {
    this.walkTo(this.map.place("home")!);
  }

  // 집에서 잠을 자요 (HUD의 잠자기 버튼)
  sleepNow() {
    if (this.walking) return;
    const home = this.map.place("home")!;
    if (this.state.x !== home.x || this.state.y !== home.y) return;
    this.goToBed("집에서 푹 잤어요");
  }

  private goToBed(text: string) {
    this.walking = true;
    this.route = [];
    this.marker.setVisible(false);
    this.state = sleep(this.state, this.map);
    this.events.emit("sleep", { text, state: this.state });
  }

  // 잠든 화면이 끝나면 HUD가 불러요. 아침 모습으로 다시 그려요
  wakeUp() {
    this.player.setPosition(this.state.x * TILE + TILE / 2, this.state.y * TILE + TILE / 2);
    this.walking = false;
    this.applyNight(false);
    this.events.emit("state", this.state);
  }

  update() {
    if (this.walking) return;
    let dir: Dir | null = this.held;
    if (!dir && this.keys) dir = (Object.keys(this.keys) as Dir[]).find(d => this.keys![d].some(key => key.isDown)) ?? null;
    if (dir) { this.route = []; this.marker.setVisible(false); }
    else if (this.route.length) {
      dir = dirTo(this.state, this.route[0]);
      this.route.shift();
      if (!this.route.length) this.marker.setVisible(false);
    }
    if (dir) this.move(dir);
  }

  private move(dir: Dir) {
    const result = step(this.state, this.map, dir);
    if (result.kind === "blocked") { this.route = []; this.marker.setVisible(false); return; }
    this.walking = true;
    const target = { x: result.kind === "slept" ? this.state.x + (dir === "left" ? -1 : dir === "right" ? 1 : 0) : result.state.x, y: result.kind === "slept" ? this.state.y + (dir === "up" ? -1 : dir === "down" ? 1 : 0) : result.state.y };
    this.tweens.add({
      targets: this.player, x: target.x * TILE + TILE / 2, y: target.y * TILE + TILE / 2, duration: DAY.stepMs,
      onComplete: () => {
        if (result.kind === "slept") { this.goToBed("행동력을 다 써서, 지쳐 잠들었어요"); return; }
        this.state = result.state;
        this.walking = false;
        if (result.becameNight) { this.applyNight(true); this.events.emit("message", "해가 졌어요. 밤이 되었어요"); }
        this.events.emit("state", this.state);
        const place = this.map.placeAt(this.state.x, this.state.y);
        if (place && !this.route.length) this.events.emit("arrive", place.name);
      }
    });
  }
}
