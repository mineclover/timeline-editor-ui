# Timeline Editor UI - Project Overview

## 프로젝트 개요

GSAP Timeline Editor는 After Effects 스타일의 비주얼 타임라인 에디터로, JSON 기반의 키프레임 애니메이션 시스템을 제공하는 React 웹 애플리케이션입니다.

## 핵심 기능

### 1. Visual Timeline Editor
- After Effects 스타일의 키프레임 편집 인터페이스
- 속성별 독립적인 키프레임 트랙
- 실시간 애니메이션 프리뷰
- Playhead를 통한 시간 탐색
- Label 마커 시스템

### 2. JSON Serialization
- 타임라인을 JSON으로 직렬화/역직렬화
- Import/Export 기능
- 타입 안전한 JSON 스키마
- 유효성 검증 시스템

### 3. GSAP Integration
- GSAP Timeline API 완벽 지원
- 모든 easing 함수 지원 (power, elastic, bounce, back 등)
- GPU 가속 Transform 속성
- CSS 속성 애니메이션

### 4. Property-based Keyframes
- 속성별 독립적인 키프레임 관리
- 각 키프레임에 대한 개별 duration 및 easing 설정
- 'to' (애니메이션) / 'set' (즉시 변경) 타입 지원

## 기술 스택

### Core
- **React 19**: UI 프레임워크
- **TypeScript**: 타입 안전성
- **GSAP 3**: 애니메이션 엔진
- **Vite**: 빌드 도구

### Styling
- **SASS Modules**: 모듈화된 스타일링
- **Design System**: 일관된 디자인 변수 및 믹스인

## 프로젝트 구조

```
timeline-editor-ui/
├── src/
│   ├── types/              # TypeScript 타입 정의
│   │   └── timeline.ts     # 타임라인 관련 타입
│   ├── utils/              # 유틸리티
│   │   └── TimelineManager.ts  # JSON ↔ GSAP 변환
│   ├── components/         # React 컴포넌트
│   │   ├── TimelineEditor.tsx      # 메인 에디터
│   │   ├── TimelineViewer.tsx      # 타임라인 뷰어
│   │   └── PropertyEditor.tsx      # 속성 에디터
│   ├── styles/             # SASS 스타일
│   │   ├── _variables.scss         # 디자인 변수
│   │   ├── _mixins.scss            # 믹스인
│   │   ├── TimelineEditor.module.scss
│   │   ├── TimelineViewer.module.scss
│   │   └── PropertyEditor.module.scss
│   ├── App.tsx             # 앱 루트
│   ├── App.scss            # 앱 스타일
│   └── main.tsx            # 엔트리 포인트
├── public/                 # 정적 파일
├── package.json
├── vite.config.ts
├── tsconfig.json
└── README.md
```

## 데이터 구조

### KeyframeTimeline
```typescript
interface KeyframeTimeline {
  config: TimelineConfig;           // GSAP Timeline 설정
  elements: {
    [elementId: string]: ElementKeyframes;
  };
  labels?: {
    [labelName: string]: number;    // 시간 위치
  };
}
```

### ElementKeyframes
```typescript
interface ElementKeyframes {
  elementId: string;
  properties: {
    [propertyName: string]: PropertyKeyframe[];
  };
}
```

### PropertyKeyframe
```typescript
interface PropertyKeyframe {
  time: number;                     // 절대 시간 (초)
  value: any;                       // 속성 값
  type?: 'to' | 'set';             // 애니메이션 타입
  duration?: number;                // 애니메이션 지속 시간
  ease?: EasingFunction;            // 이징 함수
}
```

## 지원하는 GSAP 속성

### Transform (GPU 가속)
- `x`, `y`, `z`: 위치
- `xPercent`, `yPercent`: 퍼센트 기반 위치
- `scale`, `scaleX`, `scaleY`: 크기
- `rotation`, `rotationX`, `rotationY`, `rotationZ`: 회전
- `skewX`, `skewY`: 기울기
- `transformOrigin`: 변환 원점

### Visual
- `opacity`: 투명도
- `autoAlpha`: 투명도 + visibility
- `backgroundColor`, `color`, `borderColor`: 색상
- `blur`, `brightness`, `contrast`, `saturate`: 필터

### Layout
- `width`, `height`: 크기

## 컴포넌트 설명

### TimelineEditor
메인 에디터 컴포넌트로 전체 타임라인 관리를 담당합니다.

**주요 기능:**
- Timeline 재생/일시정지/재시작
- JSON Import/Export
- 현재 시간 추적 및 표시
- 선택된 요소/속성 관리

**Props:**
```typescript
interface TimelineEditorProps {
  initialTimeline: KeyframeTimeline;
  targets: Record<string, HTMLElement>;
  onTimelineChange?: (timeline: KeyframeTimeline) => void;
}
```

### TimelineViewer
타임라인 시각화 컴포넌트로 키프레임과 레이블을 표시합니다.

**주요 기능:**
- 시간 눈금 표시
- Playhead 표시 및 드래그
- 요소별 트랙 표시
- 속성별 키프레임 마커
- Label 표시

### PropertyEditor
선택된 속성의 키프레임을 상세 편집하는 컴포넌트입니다.

**주요 기능:**
- 키프레임 추가/수정/삭제
- Duration 및 Easing 설정
- 키프레임 타입 선택 (to/set)
- 실시간 값 변경

## TimelineManager

JSON과 GSAP Timeline을 변환하는 핵심 유틸리티 클래스입니다.

### 주요 메서드

#### createFromJSON(json, targets)
JSON 타임라인을 GSAP Timeline으로 변환합니다.

```typescript
const manager = new TimelineManager();
const gsapTimeline = manager.createFromJSON(jsonTimeline, {
  box1: document.getElementById('box1'),
  box2: document.getElementById('box2'),
});
```

#### toJSON()
현재 Timeline을 JSON으로 직렬화합니다.

#### play() / pause() / restart() / seek(time)
Timeline 재생 컨트롤 메서드들입니다.

## Design System

### Color Palette
- **Background**: `#0a0a0a` (primary), `#1a1a1a` (secondary), `#2a2a2a` (tertiary)
- **Text**: `#ffffff` (primary), `#aaaaaa` (secondary), `#888888` (tertiary)
- **Accent**: `#4a9eff` (primary blue)
- **Success**: `#3fb950` (green)
- **Error**: `#f85149` (red)
- **Warning**: `#f0ad4e` (yellow)

### Typography
- **Font Family**: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto
- **Monospace**: 'Courier New', monospace
- **Sizes**: 11px (xs), 12px (sm), 14px (md), 16px (lg), 20px (xl)

### Spacing
- **xs**: 4px
- **sm**: 8px
- **md**: 12px
- **lg**: 16px
- **xl**: 20px
- **2xl**: 24px

## 개발 가이드

### 설치 및 실행

```bash
# 의존성 설치
pnpm install

# 개발 서버 실행
pnpm dev

# 프로덕션 빌드
pnpm build

# 린트
pnpm lint
```

### 새로운 속성 추가

1. `src/types/timeline.ts`에 타입 추가
2. `PropertyEditor.tsx`에 UI 추가 (필요시)
3. `TimelineManager.ts`에서 변환 로직 확인

### 새로운 컴포넌트 추가

1. `src/components/` 디렉토리에 컴포넌트 생성
2. `src/styles/` 디렉토리에 SASS 모듈 생성
3. 디자인 시스템 변수 및 믹스인 사용

## 향후 계획

### Phase 1: 기본 기능 완성 ✅
- [x] 타입 시스템
- [x] Timeline Manager
- [x] 기본 UI 컴포넌트
- [x] SASS 디자인 시스템

### Phase 2: 고급 기능
- [ ] Easing Curve Editor (베지어 곡선 편집)
- [ ] 키프레임 복사/붙여넣기
- [ ] 키프레임 다중 선택
- [ ] Undo/Redo 시스템
- [ ] 키프레임 그룹화

### Phase 3: UX 개선
- [ ] 키프레임 드래그 앤 드롭
- [ ] 타임라인 줌 인/아웃
- [ ] 속성 검색 및 필터
- [ ] 키보드 단축키
- [ ] 컨텍스트 메뉴

### Phase 4: 고급 기능
- [ ] 애니메이션 프리셋
- [ ] 템플릿 시스템
- [ ] 협업 기능 (실시간 동기화)
- [ ] 히스토리 관리

## 참조

- [GSAP Documentation](https://gsap.com/docs/v3/)
- [GSAP CSS Plugin](https://gsap.com/docs/v3/GSAP/CorePlugins/CSS)
- [Timeline Specification](../gsap-timeline-editor/docs/KEYFRAME_SYSTEM_SPEC.md)

## 라이선스

MIT License

## 기여

이슈 및 PR은 언제든 환영합니다!
