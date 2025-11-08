/**
 * Duration Calculator
 * 타임라인과 키프레임의 정확한 재생 시간 계산 유틸리티
 */

import type { PropertyKeyframe, KeyframeTimeline, TimelineConfig } from '../types/timeline';

/**
 * 개별 키프레임의 실제 duration 계산
 */
export function calculateKeyframeDuration(
  keyframe: PropertyKeyframe,
  prevKeyframe: PropertyKeyframe | null,
  defaults?: TimelineConfig['defaults']
): number {
  // set 타입은 duration이 0
  if (keyframe.type === 'set') {
    return 0;
  }

  // 명시적으로 duration이 지정된 경우
  if (keyframe.duration !== undefined) {
    return keyframe.duration;
  }

  // 이전 키프레임이 있으면 시간 차이로 계산
  if (prevKeyframe) {
    return keyframe.time - prevKeyframe.time;
  }

  // 첫 번째 키프레임이고 duration이 없으면 defaults 사용
  if (defaults?.duration !== undefined) {
    return defaults.duration;
  }

  // 기본값: keyframe.time 자체를 duration으로 사용
  return keyframe.time;
}

/**
 * 키프레임의 시작 시간 계산
 */
export function calculateKeyframeStartTime(
  keyframe: PropertyKeyframe,
  duration: number
): number {
  return keyframe.time - duration;
}

/**
 * 속성별 키프레임 배열의 총 duration 계산
 */
export function calculatePropertyDuration(
  keyframes: PropertyKeyframe[],
  defaults?: TimelineConfig['defaults']
): number {
  if (keyframes.length === 0) return 0;

  const sortedKeyframes = [...keyframes].sort((a, b) => a.time - b.time);
  const lastKeyframe = sortedKeyframes[sortedKeyframes.length - 1];

  return lastKeyframe.time;
}

/**
 * 전체 타임라인의 총 duration 계산
 */
export function calculateTimelineDuration(timeline: KeyframeTimeline): number {
  let maxDuration = 0;

  for (const element of Object.values(timeline.elements)) {
    for (const keyframes of Object.values(element.properties)) {
      const propertyDuration = calculatePropertyDuration(keyframes, timeline.config.defaults);
      maxDuration = Math.max(maxDuration, propertyDuration);
    }
  }

  return maxDuration;
}

/**
 * 키프레임의 상세 타이밍 정보
 */
export interface KeyframeTimingInfo {
  index: number;
  keyframe: PropertyKeyframe;
  startTime: number;
  endTime: number;
  duration: number;
  effectiveDuration: number; // 실제 재생 시간 (set은 0)
}

/**
 * 속성의 모든 키프레임에 대한 타이밍 정보 계산
 */
export function calculateKeyframesTimingInfo(
  keyframes: PropertyKeyframe[],
  defaults?: TimelineConfig['defaults']
): KeyframeTimingInfo[] {
  const sortedKeyframes = [...keyframes].sort((a, b) => a.time - b.time);
  const timingInfo: KeyframeTimingInfo[] = [];

  for (let i = 0; i < sortedKeyframes.length; i++) {
    const kf = sortedKeyframes[i];
    const prevKf = i > 0 ? sortedKeyframes[i - 1] : null;

    const duration = calculateKeyframeDuration(kf, prevKf, defaults);
    const startTime = calculateKeyframeStartTime(kf, duration);
    const effectiveDuration = kf.type === 'set' ? 0 : duration;

    timingInfo.push({
      index: i,
      keyframe: kf,
      startTime,
      endTime: kf.time,
      duration,
      effectiveDuration,
    });
  }

  return timingInfo;
}

/**
 * 특정 시간에 활성화된 키프레임 찾기
 */
export function findActiveKeyframeAtTime(
  keyframes: PropertyKeyframe[],
  time: number,
  defaults?: TimelineConfig['defaults']
): KeyframeTimingInfo | null {
  const timingInfo = calculateKeyframesTimingInfo(keyframes, defaults);

  for (const info of timingInfo) {
    if (time >= info.startTime && time <= info.endTime) {
      return info;
    }
  }

  return null;
}
