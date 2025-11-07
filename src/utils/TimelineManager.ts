/**
 * Timeline Manager
 * JSON 직렬화/역직렬화 및 GSAP Timeline 생성
 */

import gsap from 'gsap';
import type {
  KeyframeTimeline,
  ElementKeyframes,
  TimelineConfig,
} from '../types/timeline';

export class TimelineManager {
  private timeline: gsap.core.Timeline | null = null;

  /**
   * JSON에서 GSAP Timeline 생성
   */
  createFromJSON(json: KeyframeTimeline, targets: Record<string, HTMLElement>): gsap.core.Timeline {
    // 기존 timeline이 있으면 제거
    if (this.timeline) {
      this.timeline.kill();
    }

    // Timeline 생성
    this.timeline = gsap.timeline(json.config);

    // Labels 추가
    if (json.labels) {
      for (const [name, time] of Object.entries(json.labels)) {
        this.timeline.addLabel(name, time);
      }
    }

    // 각 요소의 키프레임 추가
    for (const [elementId, elementKeyframes] of Object.entries(json.elements)) {
      const target = targets[elementId];
      if (!target) {
        console.warn(`Target element not found: ${elementId}`);
        continue;
      }

      this.addElementKeyframes(this.timeline, target, elementKeyframes);
    }

    return this.timeline;
  }

  /**
   * 요소의 키프레임을 Timeline에 추가
   */
  private addElementKeyframes(
    timeline: gsap.core.Timeline,
    target: HTMLElement,
    elementKeyframes: ElementKeyframes
  ): void {
    const { properties } = elementKeyframes;

    // 속성별로 정렬된 키프레임 처리
    for (const [propertyName, keyframes] of Object.entries(properties)) {
      // 시간순 정렬
      const sortedKeyframes = [...keyframes].sort((a, b) => a.time - b.time);

      // 각 키프레임을 Timeline에 추가
      for (let i = 0; i < sortedKeyframes.length; i++) {
        const kf = sortedKeyframes[i];
        const prevKf = i > 0 ? sortedKeyframes[i - 1] : null;

        // 시작 시간 계산
        const startTime = prevKf ? prevKf.time : 0;
        const duration = kf.type === 'set' ? 0 : (kf.duration ?? (kf.time - startTime));

        // Tween vars 구성
        const vars: any = {
          [propertyName]: kf.value,
          duration,
        };

        if (kf.ease && kf.type !== 'set') {
          vars.ease = kf.ease;
        }

        // Timeline에 추가
        if (kf.type === 'set') {
          timeline.set(target, { [propertyName]: kf.value }, kf.time);
        } else {
          timeline.to(target, vars, kf.time - duration);
        }
      }
    }
  }

  /**
   * Timeline을 JSON으로 직렬화
   */
  toJSON(): KeyframeTimeline {
    if (!this.timeline) {
      throw new Error('No timeline to serialize');
    }

    // 기본 설정 추출
    const config: TimelineConfig = {
      paused: this.timeline.paused(),
      timeScale: this.timeline.timeScale(),
    };

    // Timeline에서 데이터 추출은 복잡하므로 기본 구조만 반환
    return {
      config,
      elements: {},
      labels: {},
    };
  }

  /**
   * Timeline 제어 메서드
   */
  play(): void {
    this.timeline?.play();
  }

  pause(): void {
    this.timeline?.pause();
  }

  restart(): void {
    this.timeline?.restart();
  }

  seek(time: number): void {
    this.timeline?.seek(time);
  }

  getCurrentTime(): number {
    return this.timeline?.time() ?? 0;
  }

  getDuration(): number {
    return this.timeline?.duration() ?? 0;
  }

  setTimeScale(scale: number): void {
    this.timeline?.timeScale(scale);
  }

  /**
   * Timeline 정리
   */
  destroy(): void {
    if (this.timeline) {
      this.timeline.kill();
      this.timeline = null;
    }
  }

  /**
   * Timeline 인스턴스 반환
   */
  getTimeline(): gsap.core.Timeline | null {
    return this.timeline;
  }
}

/**
 * JSON 직렬화/역직렬화 유틸리티
 */
export class TimelineSerializer {
  /**
   * Timeline을 JSON 문자열로 변환
   */
  static stringify(timeline: KeyframeTimeline, pretty = true): string {
    return JSON.stringify(timeline, null, pretty ? 2 : 0);
  }

  /**
   * JSON 문자열을 Timeline으로 변환
   */
  static parse(json: string): KeyframeTimeline {
    return JSON.parse(json);
  }

  /**
   * Timeline 유효성 검증
   */
  static validate(timeline: KeyframeTimeline): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!timeline.config) {
      errors.push('Missing timeline config');
    }

    if (!timeline.elements || typeof timeline.elements !== 'object') {
      errors.push('Missing or invalid elements');
    } else {
      // 각 요소 검증
      for (const [elementId, elementKeyframes] of Object.entries(timeline.elements)) {
        if (!elementKeyframes.elementId) {
          errors.push(`Missing elementId for element: ${elementId}`);
        }

        if (!elementKeyframes.properties || typeof elementKeyframes.properties !== 'object') {
          errors.push(`Missing or invalid properties for element: ${elementId}`);
        } else {
          // 각 속성의 키프레임 검증
          for (const [propertyName, keyframes] of Object.entries(elementKeyframes.properties)) {
            if (!Array.isArray(keyframes)) {
              errors.push(`Invalid keyframes for property ${propertyName} in element ${elementId}`);
              continue;
            }

            for (const kf of keyframes) {
              if (typeof kf.time !== 'number') {
                errors.push(
                  `Invalid time for keyframe in property ${propertyName} in element ${elementId}`
                );
              }
              if (kf.value === undefined) {
                errors.push(
                  `Missing value for keyframe in property ${propertyName} in element ${elementId}`
                );
              }
            }
          }
        }
      }
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }
}
