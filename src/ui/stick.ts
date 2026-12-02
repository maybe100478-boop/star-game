import type { Dir } from "../rules/townMap";

// 조이스틱 계산: 가운데에서 손가락이 얼마나, 어느 쪽으로 움직였는지로 걷는 방향을 정해요.
// 화면과 따로 떼어 두어서 시험할 수 있어요.

export const STICK = {
  deadZone: 14,   // 가운데에서 이만큼(픽셀) 안쪽은 "멈춤"
  keepRatio: 0.75, // 대각선 근처에서는 방향이 떨리지 않게, 지금 방향을 조금 더 지켜요
};

// dx, dy: 가운데에서 손가락까지 (오른쪽, 아래가 +). current: 지금 걷는 방향
export function stickDir(dx: number, dy: number, current: Dir | null = null): Dir | null {
  if (Math.hypot(dx, dy) < STICK.deadZone) return null;
  const ax = Math.abs(dx), ay = Math.abs(dy);
  const horizontal: Dir = dx < 0 ? "left" : "right";
  const vertical: Dir = dy < 0 ? "up" : "down";
  const next = ax > ay ? horizontal : vertical;
  // 가로와 세로가 비슷하면(대각선 근처), 지금 방향이 그 둘 중 하나일 때 바꾸지 않아요
  if (current && current !== next && Math.min(ax, ay) / Math.max(ax, ay) > STICK.keepRatio) {
    if (current === horizontal || current === vertical) return current;
  }
  return next;
}

// 손잡이(가운데 동그라미)를 바깥 원 안에서만 움직이게 해요
export function clampKnob(dx: number, dy: number, radius: number) {
  const dist = Math.hypot(dx, dy);
  if (dist <= radius) return { x: dx, y: dy };
  return { x: (dx / dist) * radius, y: (dy / dist) * radius };
}
