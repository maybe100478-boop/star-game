// ★ 하루와 행동력에 관한 숫자. 해 보면서 여기만 고쳐 조정해요
export const DAY = {
  maxAp: 100,     // 하루에 쓸 수 있는 행동력(%)
  stepCost: 1,    // 한 칸 움직일 때 줄어드는 행동력
  nightAt: 40,    // 행동력이 이만큼 이하로 남으면 밤
  stepMs: 120     // 한 칸을 걷는 데 걸리는 시간(밀리초). 화면에만 쓰여요
} as const;

// 장소 이름. 지도 파일(Tiled)의 places 이름과 같아야 해요
export const PLACE_NAMES: Record<string, string> = {
  home: "집",
  cafe: "카페",
  practice: "연습실",
  salon: "미용실"
};
