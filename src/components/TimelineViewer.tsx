/**
 * Timeline Viewer Component
 * 타임라인 시각화 및 키프레임 마커 표시
 */

import React, { useRef, useEffect, useState } from 'react';
import type { KeyframeTimeline } from '../types/timeline';
import { GSAP_PROPERTIES, PROPERTY_CATEGORIES, getPropertiesByCategory } from '../constants/gsapProperties';
import { calculateKeyframesTimingInfo } from '../utils/durationCalculator';
import styles from '../styles/TimelineViewer.module.scss';

interface TimelineViewerProps {
  timeline: KeyframeTimeline;
  currentTime: number;
  duration: number;
  onSeek: (time: number) => void;
  onSelectElement: (elementId: string) => void;
  onSelectProperty: (elementId: string, propertyName: string) => void;
  onAddProperty: (elementId: string, propertyName: string) => void;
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
  onAddProperty,
  selectedElementId,
  selectedProperty,
}) => {
  const timelineRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showPropertySelector, setShowPropertySelector] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>(PROPERTY_CATEGORIES[0]);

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
        {Object.entries(timeline.elements).map(([elementId, elementKeyframes]) => {
          const existingProperties = Object.keys(elementKeyframes.properties);
          const availableProperties = GSAP_PROPERTIES.filter(
            (p) => !existingProperties.includes(p.name)
          );

          return (
            <div
              key={elementId}
              className={`${styles.track} ${selectedElementId === elementId ? styles.selected : ''}`}
            >
              <div className={styles.trackHeader}>
                <span className={styles.elementName} onClick={() => onSelectElement(elementId)}>
                  {elementId}
                </span>
                <button
                  className={styles.addPropertyBtn}
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowPropertySelector(showPropertySelector === elementId ? null : elementId);
                  }}
                  title="Add Property"
                >
                  +
                </button>

                {/* Property Selector Modal */}
                {showPropertySelector === elementId && (
                  <div className={styles.propertySelector}>
                    <div className={styles.propertySelectorHeader}>
                      <h4>Add Property</h4>
                      <button
                        className={styles.closeBtn}
                        onClick={(e) => {
                          e.stopPropagation();
                          setShowPropertySelector(null);
                        }}
                      >
                        ✕
                      </button>
                    </div>

                    <div className={styles.categoryTabs}>
                      {PROPERTY_CATEGORIES.map((category) => (
                        <button
                          key={category}
                          className={`${styles.categoryTab} ${
                            selectedCategory === category ? styles.active : ''
                          }`}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedCategory(category);
                          }}
                        >
                          {category}
                        </button>
                      ))}
                    </div>

                    <div className={styles.propertyList}>
                      {getPropertiesByCategory(selectedCategory)
                        .filter((p) => !existingProperties.includes(p.name))
                        .map((property) => (
                          <div
                            key={property.name}
                            className={styles.propertyItem}
                            onClick={(e) => {
                              e.stopPropagation();
                              onAddProperty(elementId, property.name);
                              setShowPropertySelector(null);
                            }}
                          >
                            <div className={styles.propertyItemName}>{property.name}</div>
                            <div className={styles.propertyItemDesc}>{property.description}</div>
                          </div>
                        ))}
                      {getPropertiesByCategory(selectedCategory).filter(
                        (p) => !existingProperties.includes(p.name)
                      ).length === 0 && (
                        <div className={styles.noProperties}>All properties in this category are already added</div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className={styles.trackContent}>
                {Object.entries(elementKeyframes.properties).map(([propertyName, keyframes]) => {
                  const timingInfo = calculateKeyframesTimingInfo(keyframes, timeline.config.defaults);

                  return (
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
                        {timingInfo.map((info) => {
                          const isSet = info.keyframe.type === 'set';
                          const startPercent = (info.startTime / duration) * 100;
                          const endPercent = (info.endTime / duration) * 100;
                          const widthPercent = endPercent - startPercent;

                          return (
                            <div
                              key={info.index}
                              className={styles.keyframeWrapper}
                              style={{
                                left: `${startPercent}%`,
                                width: `${widthPercent}%`,
                              }}
                            >
                              {!isSet && widthPercent > 0 && (
                                <div
                                  className={styles.durationBar}
                                  title={`${info.startTime.toFixed(2)}s → ${info.endTime.toFixed(2)}s (${info.duration.toFixed(2)}s)`}
                                />
                              )}
                              <div
                                className={`${styles.keyframe} ${isSet ? styles.set : styles.to}`}
                                style={{ left: isSet ? '0%' : '100%' }}
                                title={`${info.endTime.toFixed(2)}s: ${info.keyframe.value}`}
                              >
                                <div className={styles.keyframeDiamond} />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
