# GSAP Timeline Editor

React-based visual editor for creating and editing GSAP timeline animations with JSON serialization support.

## Features

- **Visual Timeline Editor**: After Effects-style keyframe editing interface
- **JSON Serialization**: Export/import timelines as JSON
- **GSAP Integration**: Full GSAP animation support with all easing functions
- **Property-based Keyframes**: Independent keyframe tracks for each property
- **Real-time Preview**: See your animations in real-time
- **TypeScript**: Fully typed with TypeScript
- **SASS Design System**: Modular, maintainable styling

## Tech Stack

- React 19
- TypeScript
- GSAP 3
- Vite
- SASS Modules

## Getting Started

### Install Dependencies

```bash
pnpm install
```

### Run Development Server

```bash
pnpm dev
```

### Build for Production

```bash
pnpm build
```

## Usage

```tsx
import { TimelineEditor } from './components/TimelineEditor';
import type { KeyframeTimeline } from './types/timeline';

const myTimeline: KeyframeTimeline = {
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
        ],
        rotation: [
          { time: 0, value: 0 },
          { time: 1, value: 360, duration: 1, ease: 'power1.inOut' },
        ],
      },
    },
  },
  labels: {
    start: 0,
    end: 1,
  },
};

function App() {
  const targetRef = useRef<HTMLDivElement>(null);
  const [targets, setTargets] = useState({});

  useEffect(() => {
    if (targetRef.current) {
      setTargets({ box1: targetRef.current });
    }
  }, []);

  return (
    <div>
      <div ref={targetRef}>Animate Me!</div>
      <TimelineEditor
        initialTimeline={myTimeline}
        targets={targets}
        onTimelineChange={(timeline) => console.log(timeline)}
      />
    </div>
  );
}
```

## Timeline JSON Format

```json
{
  "config": {
    "paused": true,
    "defaults": {
      "duration": 0.5,
      "ease": "power2.inOut"
    }
  },
  "elements": {
    "elementId": {
      "elementId": "elementId",
      "properties": {
        "x": [
          { "time": 0, "value": 0 },
          { "time": 1, "value": 200, "duration": 0.8, "ease": "power2.out" }
        ],
        "opacity": [
          { "time": 0, "value": 0 },
          { "time": 0.5, "value": 1, "duration": 0.3 }
        ]
      }
    }
  },
  "labels": {
    "start": 0,
    "end": 1
  }
}
```

## Supported GSAP Properties

### Transform
- `x`, `y`, `z`
- `xPercent`, `yPercent`
- `scale`, `scaleX`, `scaleY`
- `rotation`, `rotationX`, `rotationY`, `rotationZ`
- `skewX`, `skewY`
- `transformOrigin`

### Visual
- `opacity`, `autoAlpha`
- `backgroundColor`, `color`, `borderColor`
- `blur`, `brightness`, `contrast`, `saturate`

### Layout
- `width`, `height`

See [GSAP Documentation](https://gsap.com/docs/v3/GSAP/CorePlugins/CSS) for full property list.

## Components

### TimelineEditor
Main editor component with playback controls and timeline management.

### TimelineViewer
Visual timeline with keyframe markers, playhead, and labels.

### PropertyEditor
Detailed property keyframe editing with easing curves.

## License

MIT
