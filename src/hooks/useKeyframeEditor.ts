/**
 * useKeyframeEditor Hook
 * 키프레임 및 속성 편집 로직
 */

import { useState, useCallback } from 'react';
import type { KeyframeTimeline, PropertyKeyframe } from '../types/timeline';

interface UseKeyframeEditorOptions {
  initialTimeline: KeyframeTimeline;
  onTimelineChange?: (timeline: KeyframeTimeline) => void;
}

interface UseKeyframeEditorReturn {
  timeline: KeyframeTimeline;
  addProperty: (elementId: string, propertyName: string) => void;
  addKeyframe: (elementId: string, propertyName: string, time: number, value: any) => void;
  updateKeyframe: (
    elementId: string,
    propertyName: string,
    index: number,
    update: Partial<PropertyKeyframe>
  ) => void;
  removeKeyframe: (elementId: string, propertyName: string, index: number) => void;
  setTimeline: (timeline: KeyframeTimeline) => void;
}

export function useKeyframeEditor({
  initialTimeline,
  onTimelineChange,
}: UseKeyframeEditorOptions): UseKeyframeEditorReturn {
  const [timeline, setTimeline] = useState<KeyframeTimeline>(initialTimeline);

  const addProperty = useCallback(
    (elementId: string, propertyName: string) => {
      const newTimeline = { ...timeline };

      if (!newTimeline.elements[elementId]) {
        newTimeline.elements[elementId] = {
          elementId,
          properties: {},
        };
      }

      // 기본 키프레임 추가 (시작점)
      newTimeline.elements[elementId].properties[propertyName] = [{ time: 0, value: 0 }];

      setTimeline(newTimeline);
      onTimelineChange?.(newTimeline);
    },
    [timeline, onTimelineChange]
  );

  const addKeyframe = useCallback(
    (elementId: string, propertyName: string, time: number, value: any) => {
      const newTimeline = { ...timeline };

      if (!newTimeline.elements[elementId]) {
        newTimeline.elements[elementId] = {
          elementId,
          properties: {},
        };
      }

      if (!newTimeline.elements[elementId].properties[propertyName]) {
        newTimeline.elements[elementId].properties[propertyName] = [];
      }

      const keyframes = newTimeline.elements[elementId].properties[propertyName];
      keyframes.push({ time, value });
      keyframes.sort((a, b) => a.time - b.time);

      setTimeline(newTimeline);
      onTimelineChange?.(newTimeline);
    },
    [timeline, onTimelineChange]
  );

  const updateKeyframe = useCallback(
    (
      elementId: string,
      propertyName: string,
      index: number,
      update: Partial<PropertyKeyframe>
    ) => {
      const newTimeline = { ...timeline };
      const keyframes = newTimeline.elements[elementId].properties[propertyName];
      keyframes[index] = { ...keyframes[index], ...update };

      setTimeline(newTimeline);
      onTimelineChange?.(newTimeline);
    },
    [timeline, onTimelineChange]
  );

  const removeKeyframe = useCallback(
    (elementId: string, propertyName: string, index: number) => {
      const newTimeline = { ...timeline };
      const keyframes = newTimeline.elements[elementId].properties[propertyName];
      keyframes.splice(index, 1);

      setTimeline(newTimeline);
      onTimelineChange?.(newTimeline);
    },
    [timeline, onTimelineChange]
  );

  const updateTimeline = useCallback(
    (newTimeline: KeyframeTimeline) => {
      setTimeline(newTimeline);
      onTimelineChange?.(newTimeline);
    },
    [onTimelineChange]
  );

  return {
    timeline,
    addProperty,
    addKeyframe,
    updateKeyframe,
    removeKeyframe,
    setTimeline: updateTimeline,
  };
}
