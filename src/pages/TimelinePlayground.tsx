/**
 * Timeline Playground
 * 여러 타임라인을 하나의 요소에 적용하여 충돌 테스트
 */

import { useEffect, useRef, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { TimelineEditor } from '../components/TimelineEditor';
import type { TimelineSpec } from '../types/multiTimeline';
import type { KeyframeTimeline } from '../types/timeline';
import styles from '../styles/TimelinePlayground.module.scss';

// 데모 타임라인 스펙들 - 충돌하는 속성(x) 포함
const DEMO_TIMELINES: TimelineSpec[] = [
  {
    id: 'timeline-1',
    name: 'Timeline 1: Position & Rotation',
    description: 'X 위치와 회전을 제어 (충돌 속성: x)',
    timeline: {
      config: {
        paused: true,
        repeat: -1,
        yoyo: true,
        defaults: {
          duration: 1,
          ease: 'power2.inOut',
        },
      },
      elements: {
        box: {
          elementId: 'box',
          properties: {
            x: [
              { time: 0, value: 0 },
              { time: 2, value: 200, duration: 2, ease: 'power2.inOut' },
            ],
            rotation: [
              { time: 0, value: 0 },
              { time: 2, value: 360, duration: 2, ease: 'power1.inOut' },
            ],
          },
        },
      },
      labels: {
        start: 0,
        end: 2,
      },
    },
  },
  {
    id: 'timeline-2',
    name: 'Timeline 2: Position & Scale',
    description: 'X 위치와 크기를 제어 (충돌 속성: x)',
    timeline: {
      config: {
        paused: true,
        repeat: -1,
        yoyo: true,
        defaults: {
          duration: 1,
          ease: 'power2.inOut',
        },
      },
      elements: {
        box: {
          elementId: 'box',
          properties: {
            x: [
              { time: 0, value: 0 },
              { time: 2, value: -150, duration: 2, ease: 'power2.inOut' },
            ],
            scale: [
              { time: 0, value: 1 },
              { time: 1, value: 1.5, duration: 1, ease: 'back.out' },
              { time: 2, value: 1, duration: 1, ease: 'elastic.out' },
            ],
          },
        },
      },
      labels: {
        start: 0,
        mid: 1,
        end: 2,
      },
    },
  },
];

export const TimelinePlayground: React.FC = () => {
  const boxRef = useRef<HTMLDivElement>(null);
  const [targets, setTargets] = useState<Record<string, HTMLElement>>({});
  const [liveValues, setLiveValues] = useState<Record<string, any>>({});

  useEffect(() => {
    if (boxRef.current) {
      setTargets({ box: boxRef.current });
    }
  }, []);

  // 실시간 값 모니터링
  useEffect(() => {
    if (!boxRef.current) return;

    const updateValues = () => {
      if (!boxRef.current) return;

      const computedStyle = window.getComputedStyle(boxRef.current);
      const transform = computedStyle.transform;

      // Transform matrix 파싱
      let x = 0, y = 0, rotation = 0, scaleX = 1, scaleY = 1;

      if (transform && transform !== 'none') {
        const values = transform.match(/matrix.*\((.+)\)/)?.[1].split(', ');
        if (values) {
          x = parseFloat(values[4]);
          y = parseFloat(values[5]);
          scaleX = parseFloat(values[0]);
          scaleY = parseFloat(values[3]);
          rotation = Math.round(Math.atan2(parseFloat(values[1]), parseFloat(values[0])) * (180 / Math.PI));
        }
      }

      setLiveValues({
        x: Math.round(x),
        y: Math.round(y),
        rotation: rotation,
        scale: Math.round(scaleX * 100) / 100,
      });
    };

    const interval = setInterval(updateValues, 50);
    return () => clearInterval(interval);
  }, []);

  const handleTimelineChange = useCallback((timelineId: string) => (timeline: KeyframeTimeline) => {
    console.log(`Timeline ${timelineId} changed:`, timeline);
  }, []);

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <Link to="/" className={styles.backLink}>
            ← Back to List
          </Link>
          <h1>Timeline Playground</h1>
          <p>
            두 개의 독립적인 타임라인이 하나의 요소를 제어합니다.
            <br />
            <strong>⚠️ 충돌 속성: x</strong> - 두 타임라인 모두 x 속성을 제어하므로 동시 재생 시 충돌이 발생합니다.
          </p>
        </div>
      </header>

      <div className={styles.content}>
        {/* Left: Timeline Editors */}
        <div className={styles.timelinesPanel}>
          {DEMO_TIMELINES.map((spec) => (
            <TimelineCard
              key={spec.id}
              spec={spec}
              targets={targets}
              onTimelineChange={handleTimelineChange(spec.id)}
            />
          ))}
        </div>

        {/* Right: Preview Area */}
        <div className={styles.previewPanel}>
          <div className={styles.previewArea}>
            <h2>Preview</h2>
            <div className={styles.stage}>
              <div ref={boxRef} className={styles.demoBox}>
                <div className={styles.boxLabel}>Demo Box</div>
                <div className={styles.boxInfo}>Controlled by 2 Timelines</div>
              </div>
            </div>
          </div>

          {/* Live Values Monitor */}
          <div className={styles.liveValuesPanel}>
            <h3>실시간 값</h3>
            <div className={styles.valuesList}>
              <div className={styles.valueItem}>
                <span className={styles.valueName}>x:</span>
                <span className={styles.valueNumber}>{liveValues.x ?? 0}px</span>
              </div>
              <div className={styles.valueItem}>
                <span className={styles.valueName}>y:</span>
                <span className={styles.valueNumber}>{liveValues.y ?? 0}px</span>
              </div>
              <div className={styles.valueItem}>
                <span className={styles.valueName}>rotation:</span>
                <span className={styles.valueNumber}>{liveValues.rotation ?? 0}°</span>
              </div>
              <div className={styles.valueItem}>
                <span className={styles.valueName}>scale:</span>
                <span className={styles.valueNumber}>{liveValues.scale ?? 1}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// 각 타임라인 카드 컴포넌트
interface TimelineCardProps {
  spec: TimelineSpec;
  targets: Record<string, HTMLElement>;
  onTimelineChange: (timeline: KeyframeTimeline) => void;
}

const TimelineCard: React.FC<TimelineCardProps> = ({ spec, targets, onTimelineChange }) => {
  const [showJSON, setShowJSON] = useState(false);

  return (
    <div className={styles.timelineCard}>
      <div className={styles.cardHeader}>
        <div className={styles.cardTitle}>
          <h3>{spec.name}</h3>
          <p>{spec.description}</p>
        </div>
        <div className={styles.cardActions}>
          <button
            className={`${styles.actionBtn} ${showJSON ? styles.active : ''}`}
            onClick={() => setShowJSON(!showJSON)}
          >
            {showJSON ? 'Hide' : 'Show'} JSON
          </button>
          <button
            className={styles.actionBtn}
            onClick={() => {
              const json = JSON.stringify(spec.timeline, null, 2);
              navigator.clipboard.writeText(json);
              alert('Timeline JSON copied to clipboard!');
            }}
          >
            Copy JSON
          </button>
        </div>
      </div>

      <div className={styles.cardProperties}>
        <strong>Properties:</strong>{' '}
        {Object.keys(spec.timeline.elements.box.properties).map((prop, idx, arr) => (
          <span key={prop}>
            <code>{prop}</code>
            {idx < arr.length - 1 && ', '}
          </span>
        ))}
      </div>

      {showJSON && (
        <div className={styles.jsonViewer}>
          <pre>{JSON.stringify(spec.timeline, null, 2)}</pre>
        </div>
      )}

      <div className={styles.cardContent}>
        {Object.keys(targets).length > 0 && (
          <TimelineEditor
            key={spec.id}
            initialTimeline={spec.timeline}
            targets={targets}
            onTimelineChange={onTimelineChange}
          />
        )}
      </div>
    </div>
  );
};
