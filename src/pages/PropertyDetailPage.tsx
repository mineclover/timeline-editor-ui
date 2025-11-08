/**
 * Property Detail Page
 * 특정 GSAP 속성과 관련 속성들에 대한 데모와 타임라인 에디터
 */

import { useEffect, useRef, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { TimelineEditor } from '../components/TimelineEditor';
import { getPropertyDefinition, GSAP_PROPERTIES, type PropertyDefinition } from '../constants/gsapProperties';
import type { KeyframeTimeline } from '../types/timeline';
import styles from '../styles/PropertyDetailPage.module.scss';

export const PropertyDetailPage: React.FC = () => {
  const { propertyName } = useParams<{ propertyName: string }>();
  const navigate = useNavigate();
  const boxRef = useRef<HTMLDivElement>(null);
  const [targets, setTargets] = useState<Record<string, HTMLElement>>({});
  const [currentPropertyName, setCurrentPropertyName] = useState<string>(propertyName || '');

  const propertyDef = propertyName ? getPropertyDefinition(propertyName) : undefined;

  // 현재 속성과 관련 속성들 가져오기
  const relatedPropertyDefs: PropertyDefinition[] = [];
  if (propertyDef?.relatedProperties) {
    propertyDef.relatedProperties.forEach((name) => {
      const def = getPropertyDefinition(name);
      if (def) relatedPropertyDefs.push(def);
    });
  }

  // 모든 속성들 (현재 + 관련)
  const allProperties = propertyDef ? [propertyDef, ...relatedPropertyDefs] : [];

  // 현재 속성의 인덱스 찾기
  const currentIndex = GSAP_PROPERTIES.findIndex((p) => p.name === propertyName);
  const prevProperty = currentIndex > 0 ? GSAP_PROPERTIES[currentIndex - 1] : null;
  const nextProperty = currentIndex < GSAP_PROPERTIES.length - 1 ? GSAP_PROPERTIES[currentIndex + 1] : null;

  useEffect(() => {
    if (boxRef.current) {
      setTargets({ demoBox: boxRef.current });
    }
  }, []);

  useEffect(() => {
    if (propertyName) {
      setCurrentPropertyName(propertyName);
    }
  }, [propertyName]);

  const handleTimelineChange = (propName: string) => (timeline: KeyframeTimeline) => {
    console.log(`Timeline changed for ${propName}:`, timeline);
  };

  if (!propertyName || !propertyDef) {
    return (
      <div className={styles.container}>
        <div className={styles.error}>
          <h1>Property Not Found</h1>
          <p>The property "{propertyName}" does not exist.</p>
          <Link to="/" className={styles.backLink}>
            ← Back to Property List
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerContent}>
          <Link to="/" className={styles.backLink}>
            ← Back to List
          </Link>
          <div className={styles.propertyInfo}>
            <h1>{propertyDef.name}</h1>
            <span className={styles.categoryBadge}>{propertyDef.category}</span>
          </div>
          <p className={styles.description}>{propertyDef.description}</p>
          <div className={styles.metadata}>
            <span>Type: <strong>{propertyDef.valueType}</strong></span>
            <span>Default: <strong>{propertyDef.defaultValue}</strong></span>
          </div>

          {relatedPropertyDefs.length > 0 && (
            <div className={styles.relatedProperties}>
              <span>Related Properties:</span>
              {relatedPropertyDefs.map((def) => (
                <button
                  key={def.name}
                  className={`${styles.relatedBtn} ${currentPropertyName === def.name ? styles.active : ''}`}
                  onClick={() => navigate(`/property/${def.name}`)}
                >
                  {def.name}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Navigation */}
        <div className={styles.navigation}>
          <button
            className={styles.navBtn}
            onClick={() => prevProperty && navigate(`/property/${prevProperty.name}`)}
            disabled={!prevProperty}
          >
            ← {prevProperty?.name || 'Previous'}
          </button>
          <span className={styles.navInfo}>
            {currentIndex + 1} / {GSAP_PROPERTIES.length}
          </span>
          <button
            className={styles.navBtn}
            onClick={() => nextProperty && navigate(`/property/${nextProperty.name}`)}
            disabled={!nextProperty}
          >
            {nextProperty?.name || 'Next'} →
          </button>
        </div>
      </header>

      <div className={styles.content}>
        {/* Preview Area */}
        <div className={styles.previewArea}>
          <h2>Preview</h2>
          <div className={styles.stage}>
            <div ref={boxRef} className={styles.demoBox}>
              <div className={styles.boxLabel}>{propertyDef.name}</div>
              <div className={styles.boxInfo}>{propertyDef.category}</div>
            </div>
          </div>
        </div>

        {/* Property Sections */}
        <div className={styles.propertySections}>
          {allProperties.map((prop) => (
            <PropertySection
              key={prop.name}
              property={prop}
              targets={targets}
              isActive={prop.name === currentPropertyName}
              onTimelineChange={handleTimelineChange(prop.name)}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

// 각 속성별 섹션 컴포넌트
interface PropertySectionProps {
  property: PropertyDefinition;
  targets: Record<string, HTMLElement>;
  isActive: boolean;
  onTimelineChange: (timeline: KeyframeTimeline) => void;
}

const PropertySection: React.FC<PropertySectionProps> = ({
  property,
  targets,
  isActive,
  onTimelineChange,
}) => {
  const [showJSON, setShowJSON] = useState(false);

  // 초기 타임라인 생성
  const initialTimeline: KeyframeTimeline = {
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
      demoBox: {
        elementId: 'demoBox',
        properties: {
          [property.name]: [
            { time: 0, value: property.defaultValue },
            {
              time: 2,
              value: getSampleEndValue(property.name, property.valueType),
              duration: 2,
              ease: 'power2.inOut',
            },
          ],
        },
      },
    },
    labels: {
      start: 0,
      end: 2,
    },
  };

  return (
    <div className={`${styles.propertySection} ${isActive ? styles.active : ''}`}>
      <div className={styles.sectionHeader}>
        <div>
          <h3>{property.name}</h3>
          <p>{property.description}</p>
        </div>
        <div className={styles.sectionActions}>
          <button
            className={`${styles.actionBtn} ${showJSON ? styles.active : ''}`}
            onClick={() => setShowJSON(!showJSON)}
          >
            {showJSON ? 'Hide' : 'Show'} JSON
          </button>
        </div>
      </div>

      {showJSON && (
        <div className={styles.jsonViewer}>
          <pre>{JSON.stringify(initialTimeline.elements.demoBox.properties[property.name], null, 2)}</pre>
        </div>
      )}

      <div className={styles.sectionContent}>
        {Object.keys(targets).length > 0 && (
          <TimelineEditor
            key={property.name}
            initialTimeline={initialTimeline}
            targets={targets}
            onTimelineChange={onTimelineChange}
          />
        )}
      </div>
    </div>
  );
};

// 샘플 종료 값 생성
function getSampleEndValue(propertyName: string, valueType: string): any {
  if (valueType === 'color') {
    return '#f093fb';
  }

  const endValues: Record<string, any> = {
    x: 300,
    y: 100,
    z: 100,
    xPercent: 100,
    yPercent: 50,
    scale: 1.5,
    scaleX: 2,
    scaleY: 0.5,
    rotation: 360,
    rotationX: 180,
    rotationY: 180,
    rotationZ: 360,
    skewX: 30,
    skewY: 15,
    opacity: 0.3,
    autoAlpha: 0.5,
    width: 200,
    height: 200,
    blur: 10,
    brightness: 2,
    contrast: 2,
    saturate: 3,
    transformOrigin: '0% 0%',
  };

  return endValues[propertyName] ?? (valueType === 'number' ? 100 : '100px');
}
