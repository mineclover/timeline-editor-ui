/**
 * Timeline Editor Component
 * 메인 타임라인 에디터
 */

import React, { useEffect, useRef, useState } from 'react';
import { TimelineManager, TimelineSerializer } from '../utils/TimelineManager';
import { TimelineViewer } from './TimelineViewer';
import { PropertyEditor } from './PropertyEditor';
import type { KeyframeTimeline, PropertyKeyframe } from '../types/timeline';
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
  const [timeline, setTimeline] = useState<KeyframeTimeline>(initialTimeline);
  const [currentTime, setCurrentTime] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [selectedElementId, setSelectedElementId] = useState<string | null>(null);
  const [selectedProperty, setSelectedProperty] = useState<string | null>(null);

  const managerRef = useRef<TimelineManager | null>(null);
  const gsapTimelineRef = useRef<any>(null);
  const animationFrameRef = useRef<number | undefined>(undefined);

  // Initialize manager on mount
  useEffect(() => {
    managerRef.current = new TimelineManager();
  }, []);

  // Timeline 초기화 및 업데이트
  useEffect(() => {
    const manager = managerRef.current;
    if (!manager) return;

    gsapTimelineRef.current = manager.createFromJSON(timeline, targets);

    // 시간 업데이트 루프
    const updateTime = () => {
      if (gsapTimelineRef.current && !gsapTimelineRef.current.paused()) {
        setCurrentTime(gsapTimelineRef.current.time());
      }
      animationFrameRef.current = requestAnimationFrame(updateTime);
    };

    animationFrameRef.current = requestAnimationFrame(updateTime);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      manager.destroy();
    };
  }, [timeline, targets]);

  const duration = gsapTimelineRef.current?.duration() ?? 5;

  // 타임라인 컨트롤
  const handlePlay = () => {
    if (gsapTimelineRef.current) {
      gsapTimelineRef.current.play();
      setPlaying(true);
    }
  };

  const handlePause = () => {
    if (gsapTimelineRef.current) {
      gsapTimelineRef.current.pause();
      setPlaying(false);
    }
  };

  const handleRestart = () => {
    if (gsapTimelineRef.current) {
      gsapTimelineRef.current.restart();
      setPlaying(true);
    }
  };

  const handleSeek = (time: number) => {
    if (gsapTimelineRef.current) {
      gsapTimelineRef.current.seek(time);
      setCurrentTime(time);
    }
  };

  // 속성 추가
  const handleAddProperty = (elementId: string, propertyName: string) => {
    const newTimeline = { ...timeline };

    if (!newTimeline.elements[elementId]) {
      newTimeline.elements[elementId] = {
        elementId,
        properties: {},
      };
    }

    // 기본 키프레임 추가 (시작점)
    newTimeline.elements[elementId].properties[propertyName] = [
      { time: 0, value: 0 },
    ];

    setTimeline(newTimeline);
    onTimelineChange?.(newTimeline);

    // 자동으로 새로 추가된 속성 선택
    setSelectedElementId(elementId);
    setSelectedProperty(propertyName);
  };

  // 키프레임 편집
  const handleAddKeyframe = (elementId: string, propertyName: string, time: number, value: any) => {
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
  };

  const handleUpdateKeyframe = (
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
  };

  const handleRemoveKeyframe = (elementId: string, propertyName: string, index: number) => {
    const newTimeline = { ...timeline };
    const keyframes = newTimeline.elements[elementId].properties[propertyName];
    keyframes.splice(index, 1);

    setTimeline(newTimeline);
    onTimelineChange?.(newTimeline);
  };

  // JSON Export/Import
  const handleExport = () => {
    const json = TimelineSerializer.stringify(timeline);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'timeline.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (e: React.ChangeEvent<HTMLInputElement>) => {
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

        setTimeline(importedTimeline);
        onTimelineChange?.(importedTimeline);
      } catch (error) {
        alert('Failed to import timeline: ' + (error as Error).message);
      }
    };
    reader.readAsText(file);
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
          <button onClick={handleRestart} title="Restart">
            ⏮
          </button>
          {playing ? (
            <button onClick={handlePause} title="Pause">
              ⏸
            </button>
          ) : (
            <button onClick={handlePlay} title="Play">
              ▶
            </button>
          )}
          <span className={styles.timeDisplay}>
            {currentTime.toFixed(2)}s / {duration.toFixed(2)}s
          </span>
        </div>

        <div className={styles.fileControls}>
          <button onClick={handleExport}>Export JSON</button>
          <label className={styles.importBtn}>
            Import JSON
            <input type="file" accept=".json" onChange={handleImport} style={{ display: 'none' }} />
          </label>
        </div>
      </div>

      {/* Timeline Viewer */}
      <TimelineViewer
        timeline={timeline}
        currentTime={currentTime}
        duration={duration}
        onSeek={handleSeek}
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
          onAddKeyframe={(time, value) =>
            handleAddKeyframe(selectedElementId, selectedProperty, time, value)
          }
          onUpdateKeyframe={(index, update) =>
            handleUpdateKeyframe(selectedElementId, selectedProperty, index, update)
          }
          onRemoveKeyframe={(index) =>
            handleRemoveKeyframe(selectedElementId, selectedProperty, index)
          }
        />
      )}
    </div>
  );
};
