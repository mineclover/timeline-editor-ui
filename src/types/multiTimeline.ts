/**
 * Multi Timeline Types
 * 여러 타임라인을 관리하기 위한 타입 정의
 */

import type { KeyframeTimeline } from './timeline';

export interface TimelineSpec {
  id: string;
  name: string;
  description?: string;
  timeline: KeyframeTimeline;
}

export interface MultiTimelineConfig {
  timelines: TimelineSpec[];
  // 공통 타겟 요소들
  sharedTargets?: Record<string, string>; // elementId -> selector
}
