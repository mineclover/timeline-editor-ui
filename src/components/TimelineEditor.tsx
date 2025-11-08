/**
 * Timeline Editor Component
 * 메인 타임라인 에디터
 */

import React, { useState } from 'react';
import { TimelineViewer } from './TimelineViewer';
import { PropertyEditor } from './PropertyEditor';
import { useTimeline } from '../hooks/useTimeline';
import { useKeyframeEditor } from '../hooks/useKeyframeEditor';
import { useTimelineSerializer } from '../hooks/useTimelineSerializer';
import type { KeyframeTimeline } from '../types/timeline';
import styles from '../styles/TimelineEditor.module.scss';

interface TimelineEditorProps {
  initialTimeline: KeyframeTimeline;
  targets: Record<string, HTMLElement>;
  onTimelineChange?: (timeline: KeyframeTimeline) => void;
}

export const TimelineEditor: React.FC<TimelineEditorProps> = ({
  initialTimeline,
  targets,
  onTimelineChange,
}) => {
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [selectedProperty, setSelectedProperty] = useState<string | null>(null);

  // 키프레임 편집 훅
  const { timeline, addProperty, addKeyframe, updateKeyframe, removeKeyframe, setTimeline } =
    useKeyframeEditor({
      initialTimeline,
      onTimelineChange,
    });

  // GSAP Timeline 제어 훅
  const { currentTime, duration, playing, play, pause, restart, seek } = useTimeline({
    timeline,
    targets,
  });

  // JSON Export/Import 훅
  const { exportTimeline, importTimeline } = useTimelineSerializer({
    timeline,
    onImport: setTimeline,
  });

  // 속성 추가 (선택 상태도 업데이트)
  const handleAddProperty = (elementId: string, propertyName: string) => {
    addProperty(elementId, propertyName);
    setSelectedElementId(elementId);
    setSelectedProperty(propertyName);
  };

  const selectedKeyframes =
    selectedElementId && selectedProperty
      ? timeline.elements[selectedElementId]?.properties[selectedProperty] ?? []
      : [];

  return (
    <div className={styles.timelineEditor}>
      {/* Controls */}
      <div className={styles.controls}>
        <div className={styles.playbackControls}>
          <button onClick={restart} title="Restart">
            ⏮
          </button>
          {playing ? (
            <button onClick={pause} title="Pause">
              ⏸
            </button>
          ) : (
            <button onClick={play} title="Play">
              ▶
            </button>
          )}
          <span className={styles.timeDisplay}>
            {currentTime.toFixed(2)}s / {duration.toFixed(2)}s
          </span>
        </div>

        <div className={styles.fileControls}>
          <button onClick={exportTimeline}>Export JSON</button>
          <label className={styles.importBtn}>
            Import JSON
            <input type="file" accept=".json" onChange={importTimeline} style={{ display: 'none' }} />
          </label>
        </div>
      </div>

      {/* Timeline Viewer */}
      <TimelineViewer
        timeline={timeline}
        currentTime={currentTime}
        duration={duration}
        onSeek={seek}
        onSelectElement={setSelectedElementId}
        onSelectProperty={(elementId, propertyName) => {
          setSelectedElementId(elementId);
          setSelectedProperty(propertyName);
        }}
        onAddProperty={handleAddProperty}
        selectedElementId={selectedElementId}
        selectedProperty={selectedProperty}
      />

      {/* Property Editor */}
      {selectedElementId && selectedProperty && (
        <PropertyEditor
          elementId={selectedElementId}
          propertyName={selectedProperty}
          keyframes={selectedKeyframes}
          defaults={timeline.config.defaults}
          onAddKeyframe={(time, value) =>
            addKeyframe(selectedElementId, selectedProperty, time, value)
          }
          onUpdateKeyframe={(index, update) =>
            updateKeyframe(selectedElementId, selectedProperty, index, update)
          }
          onRemoveKeyframe={(index) =>
            removeKeyframe(selectedElementId, selectedProperty, index)
          }
        />
      )}
    </div>
  );
};
