/**
 * Property Editor Component
 * 속성값 편집 컴포넌트
 */

import React from 'react';
import type { PropertyKeyframe, EasingFunction } from '../types/timeline';
import { getPropertyDefinition, type PropertyDefinition } from '../constants/gsapProperties';
import styles from '../styles/PropertyEditor.module.scss';

interface PropertyEditorProps {
  elementId: string;
  propertyName: string;
  keyframes: PropertyKeyframe[];
  onAddKeyframe: (time: number, value: any) => void;
  onUpdateKeyframe: (index: number, keyframe: Partial<PropertyKeyframe>) => void;
  onRemoveKeyframe: (index: number) => void;
}

interface ValueInputProps {
  value: any;
  onChange: (value: any) => void;
  propertyDef?: PropertyDefinition;
}

const ValueInput: React.FC<ValueInputProps> = ({ value, onChange, propertyDef }) => {
  const valueType = propertyDef?.valueType || 'string';

  switch (valueType) {
    case 'number':
      return (
        <input
          type="number"
          value={value}
          step="0.1"
          onChange={(e) => onChange(Number(e.target.value))}
        />
      );
    case 'color':
      return (
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            style={{ width: '60px', height: '30px', cursor: 'pointer' }}
          />
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="#000000"
            style={{ flex: 1 }}
          />
        </div>
      );
    case 'string':
    default:
      return (
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      );
  }
};

const EASING_OPTIONS: EasingFunction[] = [
  'none',
  'power1.in',
  'power1.out',
  'power1.inOut',
  'power2.in',
  'power2.out',
  'power2.inOut',
  'power3.in',
  'power3.out',
  'power3.inOut',
  'back.in',
  'back.out',
  'back.inOut',
  'elastic.in',
  'elastic.out',
  'elastic.inOut',
  'bounce.in',
  'bounce.out',
  'bounce.inOut',
];

export const PropertyEditor: React.FC<PropertyEditorProps> = ({
  elementId,
  propertyName,
  keyframes,
  onAddKeyframe,
  onUpdateKeyframe,
  onRemoveKeyframe,
}) => {
  const propertyDef = getPropertyDefinition(propertyName);
  const [newTime, setNewTime] = React.useState(0);
  const [newValue, setNewValue] = React.useState(propertyDef?.defaultValue || '');

  const handleAddKeyframe = () => {
    if (newValue === '') return;

    // Convert value based on type
    let value = newValue;
    if (propertyDef?.valueType === 'number') {
      value = Number(newValue);
    }

    onAddKeyframe(newTime, value);
    setNewValue(propertyDef?.defaultValue || '');
  };

  return (
    <div className={styles.propertyEditor}>
      <div className={styles.header}>
        <h3>
          {elementId} / {propertyName}
        </h3>
        {propertyDef && (
          <p style={{ fontSize: '12px', color: '#aaa', margin: '4px 0 0 0' }}>
            {propertyDef.description}
          </p>
        )}
      </div>

      <div className={styles.keyframesList}>
        {keyframes.map((kf, index) => (
          <div key={index} className={styles.keyframeItem}>
            <div className={styles.keyframeHeader}>
              <span className={styles.time}>Time: {kf.time.toFixed(2)}s</span>
              <button
                className={styles.removeBtn}
                onClick={() => onRemoveKeyframe(index)}
                title="Remove keyframe"
              >
                ✕
              </button>
            </div>

            <div className={styles.field}>
              <label>Value:</label>
              <ValueInput
                value={kf.value}
                onChange={(value) => onUpdateKeyframe(index, { value })}
                propertyDef={propertyDef}
              />
            </div>

            <div className={styles.field}>
              <label>Duration:</label>
              <input
                type="number"
                value={kf.duration ?? 0}
                min="0"
                step="0.1"
                onChange={(e) =>
                  onUpdateKeyframe(index, { duration: Number(e.target.value) })
                }
              />
            </div>

            <div className={styles.field}>
              <label>Easing:</label>
              <select
                value={kf.ease ?? 'none'}
                onChange={(e) =>
                  onUpdateKeyframe(index, { ease: e.target.value as EasingFunction })
                }
              >
                {EASING_OPTIONS.map((ease) => (
                  <option key={ease} value={ease}>
                    {ease}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.field}>
              <label>Type:</label>
              <select
                value={kf.type ?? 'to'}
                onChange={(e) =>
                  onUpdateKeyframe(index, { type: e.target.value as 'to' | 'set' })
                }
              >
                <option value="to">Animate (to)</option>
                <option value="set">Instant (set)</option>
              </select>
            </div>
          </div>
        ))}
      </div>

      <div className={styles.addKeyframe}>
        <h4>Add Keyframe</h4>
        <div className={styles.addFields}>
          <div className={styles.field}>
            <label>Time (s):</label>
            <input
              type="number"
              value={newTime}
              min="0"
              step="0.1"
              onChange={(e) => setNewTime(Number(e.target.value))}
            />
          </div>
          <div className={styles.field}>
            <label>Value:</label>
            <ValueInput
              value={newValue}
              onChange={setNewValue}
              propertyDef={propertyDef}
            />
          </div>
          <button className={styles.addBtn} onClick={handleAddKeyframe}>
            Add Keyframe
          </button>
        </div>
      </div>
    </div>
  );
};
