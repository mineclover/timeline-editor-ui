/**
 * Timeline Editor Types
 * JSON 직렬화 및 GSAP 타임라인 생성을 위한 타입 정의
 */

/**
 * Easing Type
 */
export type EasingType =
  | 'none'
  | 'power1'
  | 'power2'
  | 'power3'
  | 'power4'
  | 'back'
  | 'elastic'
  | 'bounce'
  | 'circ'
  | 'expo'
  | 'sine';

export type EasingMode = 'in' | 'out' | 'inOut';

export type EasingFunction =
  | 'none'
  | `${Exclude<EasingType, 'none'>}.${EasingMode}`
  | `${Exclude<EasingType, 'none'>}`
  | string;

/**
 * GSAP 애니메이션 가능한 CSS 속성
 */
export interface GSAPProperties {
  // Transform
  x?: number;
  y?: number;
  z?: number;
  xPercent?: number;
  yPercent?: number;
  scale?: number;
  scaleX?: number;
  scaleY?: number;
  rotation?: number;
  rotationX?: number;
  rotationY?: number;
  rotationZ?: number;
  skewX?: number;
  skewY?: number;
  transformOrigin?: string;

  // Visual
  opacity?: number;
  autoAlpha?: number;
  backgroundColor?: string;
  color?: string;
  borderColor?: string;

  // Layout
  width?: number | string;
  height?: number | string;

  // Filter
  blur?: number;
  brightness?: number;
  contrast?: number;
  saturate?: number;

  // Other
  [key: string]: any;
}

/**
 * Keyframe Type
 */
export type KeyframeType = 'to' | 'set';

/**
 * Property Keyframe
 * 단일 속성의 특정 시간 값
 */
export interface PropertyKeyframe {
  time: number;
  value: any;
  type?: KeyframeType;
  duration?: number;
  ease?: EasingFunction;
}

/**
 * Element Keyframes
 * 요소의 속성별 키프레임 타임라인
 */
export interface ElementKeyframes {
  elementId: string;
  properties: {
    [propertyName: string]: PropertyKeyframe[];
  };
}

/**
 * Timeline Configuration
 */
export interface TimelineConfig {
  paused?: boolean;
  delay?: number;
  timeScale?: number;
  repeat?: number;
  repeatDelay?: number;
  yoyo?: boolean;
  defaults?: {
    duration?: number;
    ease?: EasingFunction;
  };
}

/**
 * Keyframe Timeline
 * 전체 타임라인 정의 (JSON 직렬화 가능)
 */
export interface KeyframeTimeline {
  config: TimelineConfig;
  elements: {
    [elementId: string]: ElementKeyframes;
  };
  labels?: {
    [labelName: string]: number;
  };
}

/**
 * Timeline Editor State
 * UI 에디터의 상태
 */
export interface TimelineEditorState {
  timeline: KeyframeTimeline;
  selectedElementId: string | null;
  selectedProperty: string | null;
  selectedTime: number;
  currentTime: number;
  duration: number;
  playing: boolean;
}
