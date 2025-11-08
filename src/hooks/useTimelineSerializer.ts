/**
 * useTimelineSerializer Hook
 * Timeline JSON Export/Import 로직
 */

import { useCallback } from 'react';
import { TimelineSerializer } from '../utils/TimelineManager';
import type { KeyframeTimeline } from '../types/timeline';

interface UseTimelineSerializerOptions {
  timeline: KeyframeTimeline;
  onImport: (timeline: KeyframeTimeline) => void;
}

interface UseTimelineSerializerReturn {
  exportTimeline: () => void;
  importTimeline: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export function useTimelineSerializer({
  timeline,
  onImport,
}: UseTimelineSerializerOptions): UseTimelineSerializerReturn {
  const exportTimeline = useCallback(() => {
    const json = TimelineSerializer.stringify(timeline);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'timeline.json';
    a.click();
    URL.revokeObjectURL(url);
  }, [timeline]);

  const importTimeline = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const file = e.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
        try {
          const json = event.target?.result as string;
          const importedTimeline = TimelineSerializer.parse(json);

          const validation = TimelineSerializer.validate(importedTimeline);
          if (!validation.valid) {
            alert('Invalid timeline JSON:\n' + validation.errors.join('\n'));
            return;
          }

          onImport(importedTimeline);
        } catch (error) {
          alert('Failed to import timeline: ' + (error as Error).message);
        }
      };
      reader.readAsText(file);
    },
    [onImport]
  );

  return {
    exportTimeline,
    importTimeline,
  };
}
