import Phaser from "phaser";

// SVG 글자를 Phaser가 쓸 수 있는 그림(텍스처)으로 바꿔요
export async function svgTexture(scene: Phaser.Scene, key: string, svg: string): Promise<string> {
  const image = new Image();
  image.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
  await image.decode();
  if (scene.textures.exists(key)) scene.textures.remove(key);
  scene.textures.addImage(key, image);
  return key;
}
