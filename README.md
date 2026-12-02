# 스타 육성 게임 (가제)

기획은 `docs/기획서.md`, 개발 순서는 `docs/개발계획.md`, 진행 상황은 `docs/진행기록.md`에 있어요.

## 내 컴퓨터에서 실행하기

VS Code에서 `game1` 폴더를 터미널로 연 뒤 입력해요.

```
npm install      # 처음 한 번만. 필요한 도구를 내려받아요
npm run dev      # 게임을 켜요. 나오는 주소(http://localhost:5173)를 브라우저로 열어요
```

같은 와이파이에 연결된 휴대폰에서는 `npm run dev`가 보여 주는 `Network:` 주소로 열 수 있어요. 끌 때는 터미널에서 `Ctrl + C`를 눌러요.

- 0단계 그림 시안: 주소 끝에 `?art`를 붙여요. 예: `http://localhost:5173/?art`
- 동네 지도는 `public/maps/town.json`이에요. 무료 프로그램 Tiled로 열어 고칠 수 있어요.
- 행동력 같은 숫자는 `src/data/day.ts`에서 고쳐요.

## 시험하기

```
npm test         # 게임 규칙 시험
npm run build    # 배포용 파일을 dist 폴더에 만들어요 (타입 검사 포함)
```

## 웹에 배포하기 (GitHub Pages)

1. GitHub에서 새 저장소를 만들어요. 무료 계정에서는 **Public**이어야 Pages를 쓸 수 있고, 코드도 공개돼요.
2. **Add file → Upload files**로 이 폴더의 내용을 올려요. `node_modules`와 `dist` 폴더는 올리지 않아요.
3. 저장소의 **Settings → Pages → Source**를 **GitHub Actions**로 바꿔요.
4. 몇 분 뒤 **Actions** 탭에서 초록색 체크가 뜨면 배포 완료예요. 주소는 Settings → Pages에 나와요.
