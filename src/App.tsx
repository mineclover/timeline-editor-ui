import { useEffect, useRef, useState } from 'react';
import { TimelineEditor } from './components/TimelineEditor';
import type { KeyframeTimeline } from './types/timeline';
import './App.scss';

const DEMO_TIMELINE: KeyframeTimeline = {
  config: {
    paused: true,
    defaults: {
      duration: 0.5,
      ease: 'power2.inOut',
    },
  },
  elements: {
    box1: {
      elementId: 'box1',
      properties: {
        x: [
          { time: 0, value: 0 },
          { time: 1, value: 200, duration: 0.8, ease: 'power2.out' },
          { time: 3, value: 400, duration: 1, ease: 'elastic.out' },
        ],
        y: [
          { time: 0, value: 0 },
          { time: 1, value: -50, duration: 0.8, ease: 'power2.inOut' },
          { time: 3, value: 0, duration: 1, ease: 'bounce.out' },
        ],
        rotation: [
          { time: 0, value: 0 },
          { time: 3, value: 360, duration: 2, ease: 'power1.inOut' },
        ],
        scale: [
          { time: 0, value: 1 },
          { time: 0.5, value: 1.5, duration: 0.3, ease: 'back.out' },
          { time: 1, value: 1, duration: 0.3, ease: 'power2.in' },
        ],
        opacity: [
          { time: 0, value: 0 },
          { time: 0.3, value: 1, duration: 0.3, ease: 'power1.out' },
        ],
      },
    },
    box2: {
      elementId: 'box2',
      properties: {
        x: [
          { time: 0, value: 0 },
          { time: 2, value: 300, duration: 1.5, ease: 'power2.inOut' },
        ],
        scale: [
          { time: 0, value: 1 },
          { time: 1, value: 0.5, duration: 0.5, ease: 'power2.in' },
          { time: 2, value: 1.2, duration: 0.8, ease: 'elastic.out' },
        ],
        backgroundColor: [
          { time: 0, value: '#667eea' },
          { time: 1.5, value: '#f093fb', duration: 0.8, ease: 'none' },
        ],
      },
    },
  },
  labels: {
    start: 0,
    middle: 1.5,
    end: 3,
  },
};

function App() {
  const box1Ref = useRef<HTMLDivElement>(null);
  const box2Ref = useRef<HTMLDivElement>(null);
  const [targets, setTargets] = useState<Record<string, HTMLElement>>({});

  useEffect(() => {
    if (box1Ref.current && box2Ref.current) {
      setTargets({
        box1: box1Ref.current,
        box2: box2Ref.current,
      });
    }
  }, []);

  const handleTimelineChange = (timeline: KeyframeTimeline) => {
    console.log('Timeline changed:', timeline);
  };

  return (
    <div className="app">
      <header className="app-header">
        <h1>GSAP Timeline Editor</h1>
        <p>JSON-based Timeline Editor with React UI</p>
      </header>

      <div className="app-content">
        {/* Preview Area */}
        <div className="preview-area">
          <h2>Preview</h2>
          <div className="stage">
            <div ref={box1Ref} className="box box1">
              Box 1
            </div>
            <div ref={box2Ref} className="box box2">
              Box 2
            </div>
          </div>
        </div>

        {/* Editor */}
        <div className="editor-area">
          {Object.keys(targets).length > 0 && (
            <TimelineEditor
              initialTimeline={DEMO_TIMELINE}
              targets={targets}
              onTimelineChange={handleTimelineChange}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
