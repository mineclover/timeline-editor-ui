/**
 * Timeline Viewer Component
 * 타임라인 시각화 및 키프레임 마커 표시
 */

import React, { useRef, useEffect } from 'react';
import type { KeyframeTimeline } from '../types/timeline';
import styles from '../styles/TimelineViewer.module.scss';

interface TimelineViewerProps {
  timeline: KeyframeTimeline;
  currentTime: number;
  duration: number;
  onSeek: (time: number) => void;
  onSelectElement: (elementId: string) => void;
  onSelectProperty: (elementId: string, propertyName: string) => void;
  selectedElementId: string | null;
  selectedProperty: string | null;
}

export const TimelineViewer: React.FC<TimelineViewerProps> = ({
  timeline,
  currentTime,
  duration,
  onSeek,
  onSelectElement,
  onSelectProperty,
  selectedElementId,
  selectedProperty,
}) => {
  const timelineRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = React.useState(false);

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    setIsDragging(true);
    handleSeek(e);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isDragging) {
      handleSeek(e);
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!timelineRef.current) return;

    const rect = timelineRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = Math.max(0, Math.min(1, x / rect.width));
    const time = percentage * duration;

    onSeek(time);
  };

  useEffect(() => {
    if (isDragging) {
      const handleGlobalMouseUp = () => setIsDragging(false);
      window.addEventListener('mouseup', handleGlobalMouseUp);
      return () => window.removeEventListener('mouseup', handleGlobalMouseUp);
    }
  }, [isDragging]);

  // 시간 눈금 생성
  const timeMarkers = [];
  const step = duration > 10 ? 1 : 0.5;
  for (let t = 0; t <= duration; t += step) {
    const position = (t / duration) * 100;
    timeMarkers.push(
      <div key={t} className={styles.timeMarker} style={{ left: `${position}%` }}>
        <span>{t.toFixed(1)}s</span>
      </div>
    );
  }

  return (
    <div className={styles.timelineViewer}>
      {/* Time Ruler */}
      <div className={styles.timeRuler}>
        <div
          ref={timelineRef}
          className={styles.timeRulerTrack}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
        >
          {timeMarkers}

          {/* Playhead */}
          <div
            className={styles.playhead}
            style={{ left: `${(currentTime / duration) * 100}%` }}
          />

          {/* Labels */}
          {timeline.labels &&
            Object.entries(timeline.labels).map(([name, time]) => (
              <div
                key={name}
                className={styles.label}
                style={{ left: `${(time / duration) * 100}%` }}
                title={name}
              >
                <span>{name}</span>
              </div>
            ))}
        </div>
      </div>

      {/* Element Tracks */}
      <div className={styles.tracks}>
        {Object.entries(timeline.elements).map(([elementId, elementKeyframes]) => (
          <div
            key={elementId}
            className={`${styles.track} ${selectedElementId === elementId ? styles.selected : ''}`}
          >
            <div className={styles.trackHeader} onClick={() => onSelectElement(elementId)}>
              <span className={styles.elementName}>{elementId}</span>
            </div>

            <div className={styles.trackContent}>
              {Object.entries(elementKeyframes.properties).map(([propertyName, keyframes]) => (
                <div
                  key={propertyName}
                  className={`${styles.propertyTrack} ${
                    selectedElementId === elementId && selectedProperty === propertyName
                      ? styles.selected
                      : ''
                  }`}
                  onClick={() => onSelectProperty(elementId, propertyName)}
                >
                  <span className={styles.propertyName}>{propertyName}</span>

                  <div className={styles.keyframesContainer}>
                    {keyframes.map((kf, index) => (
                      <div
                        key={index}
                        className={`${styles.keyframe} ${kf.type === 'set' ? styles.set : styles.to}`}
                        style={{ left: `${(kf.time / duration) * 100}%` }}
                        title={`${kf.time.toFixed(2)}s: ${kf.value}`}
                      >
                        <div className={styles.keyframeDiamond} />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
