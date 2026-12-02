import Phaser from "phaser";
import { characterSvg, RIG } from "../character/parts";
import { DEFAULT_LOOK, type Look } from "../character/look";
import { dreamFrameSvg, homeSvg, SCENE, stageSvg, townSvg } from "../art/backgrounds";
import { svgTexture } from "../art/texture";

// 0단계 그림 시안: 같은 캐릭터를 집, 동네, 무대에 한꺼번에 보여줘요.
// 장면마다 카메라를 하나씩 두고, 세계 안에서 서로 떨어진 곳에 그려요.
const PLACES = [
  { key: "home", name: "집", x: 0 },
  { key: "town", name: "동네", x: 2000 },
  { key: "stage", name: "무대", x: 4000 }
] as const;

export class ArtTestScene extends Phaser.Scene {
  private look: Look = DEFAULT_LOOK;
  private version = 0;
  private people: Phaser.GameObjects.Image[] = [];
  private frame?: Phaser.GameObjects.Image;
  private views: Phaser.Cameras.Scene2D.Camera[] = [];
  private labels: Phaser.GameObjects.Text[] = [];

  constructor() {
    super("art-test");
  }

  async create() {
    await Promise.all([
      svgTexture(this, "bg-home", homeSvg()),
      svgTexture(this, "bg-town", townSvg()),
      svgTexture(this, "bg-stage", stageSvg())
    ]);
    PLACES.forEach(place => {
      this.add.image(place.x, 0, "bg-" + place.key).setOrigin(0);
      this.labels.push(this.add.text(place.x + 14, 10, place.name, { fontFamily: "Noto Sans KR, sans-serif", fontSize: "20px", fontStyle: "bold", color: "#ffffff", stroke: "#2c1a33", strokeThickness: 5 }));
    });
    this.cameras.main.setVisible(false);
    this.views = PLACES.map(place => this.cameras.add(0, 0, 10, 10).setScroll(place.x, 0).setBackgroundColor("#2c1a33"));
    this.scale.on("resize", this.layout, this);
    this.layout();
    await this.setLook(this.look);
    this.game.events.emit("art-ready");
  }

  // 세 장면이 가장 크게 보이도록 1~3줄 중에서 고르고, 장면이 잘리지 않게 칸 안에 맞춰요
  private layout() {
    const { width, height } = this.scale.gameSize, gap = 6;
    let best = { cols: 1, rows: 3, zoom: 0 };
    for (const cols of [1, 2, 3]) {
      const rows = Math.ceil(PLACES.length / cols);
      const zoom = Math.min((width - gap * (cols - 1)) / cols / SCENE.width, (height - gap * (rows - 1)) / rows / SCENE.height);
      if (zoom > best.zoom) best = { cols, rows, zoom };
    }
    const { cols, rows, zoom } = best, w = (width - gap * (cols - 1)) / cols, h = (height - gap * (rows - 1)) / rows;
    this.views.forEach((view, i) => {
      const col = i % cols, row = Math.floor(i / cols);
      // 마지막 줄에 장면이 하나만 남으면 가운데에 놓아요
      const left = row === rows - 1 && PLACES.length % cols ? (width - w) / 2 : col * (w + gap);
      view.setViewport(Math.round(left), Math.round(row * (h + gap)), Math.round(w), Math.round(h)).setZoom(zoom);
      view.centerOn(PLACES[i].x + SCENE.width / 2, SCENE.height / 2);
      // 이름표는 장면의 왼쪽 위에 둬요. 화면이 작아도 같은 크기로 보이게 해요
      this.labels[i].setPosition(PLACES[i].x + 10 / zoom, 8 / zoom).setScale(1 / zoom);
    });
  }

  // 생김새가 바뀌면 캐릭터 그림을 새로 만들어 세 장면에 넣어요
  async setLook(look: Look) {
    this.look = look;
    const version = ++this.version;
    const [daily, small, stage, frame] = await Promise.all([
      svgTexture(this, `daily-${version}`, characterSvg(look, "daily", 1)),
      svgTexture(this, `small-${version}`, characterSvg(look, "daily", 0.5)),
      svgTexture(this, `stage-${version}`, characterSvg(look, "stage", 1.2)),
      svgTexture(this, `frame-${version}`, dreamFrameSvg(look))
    ]);
    if (version !== this.version) return; // 더 새로운 생김새가 이미 있어요
    this.people.forEach(one => one.destroy());
    this.frame?.destroy();
    // 꿈 액자는 벽 왼쪽, 캐릭터는 가운데에 서요
    this.frame = this.add.image(PLACES[0].x + 120, 54, frame).setOrigin(0).setScale(0.82);
    this.people = [
      this.add.image(PLACES[0].x + 330, 400, daily).setOrigin(0.5, 372 / RIG.height),
      this.add.image(PLACES[1].x + 7 * 48 + 24, 6 * 48 + 40, small).setOrigin(0.5, 372 / RIG.height),
      this.add.image(PLACES[2].x + 360, 372, stage).setOrigin(0.5, 372 / RIG.height)
    ];
    // 이전 그림은 지워서 메모리를 아껴요
    for (const old of ["daily", "small", "stage", "frame"]) {
      const key = `${old}-${version - 1}`;
      if (this.textures.exists(key)) this.textures.remove(key);
    }
    this.tweens.add({ targets: this.people[2], y: "-=8", duration: 420, yoyo: true, repeat: -1, ease: "Sine.inOut" });
    this.tweens.add({ targets: this.people[1], scaleY: 0.96, duration: 500, yoyo: true, repeat: -1 });
  }
}
