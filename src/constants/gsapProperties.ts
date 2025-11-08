/**
 * GSAP Animatable Properties
 * GSAP에서 애니메이션 가능한 속성 목록
 */

export interface PropertyDefinition {
  name: string;
  category: string;
  description: string;
  defaultValue: string;
  valueType: 'number' | 'string' | 'color';
  relatedProperties?: string[]; // 관련 속성들
}

export const GSAP_PROPERTIES: PropertyDefinition[] = [
  // Transform Properties
  {
    name: 'x',
    category: 'Transform',
    description: 'Horizontal position in pixels',
    defaultValue: '0',
    valueType: 'number',
    relatedProperties: ['xPercent'],
  },
  {
    name: 'y',
    category: 'Transform',
    description: 'Vertical position in pixels',
    defaultValue: '0',
    valueType: 'number',
    relatedProperties: ['yPercent'],
  },
  {
    name: 'z',
    category: 'Transform',
    description: 'Z-axis position in pixels (3D)',
    defaultValue: '0',
    valueType: 'number',
  },
  {
    name: 'xPercent',
    category: 'Transform',
    description: 'Horizontal position as percentage of element width',
    defaultValue: '0',
    valueType: 'number',
    relatedProperties: ['x'],
  },
  {
    name: 'yPercent',
    category: 'Transform',
    description: 'Vertical position as percentage of element height',
    defaultValue: '0',
    valueType: 'number',
    relatedProperties: ['y'],
  },
  {
    name: 'scale',
    category: 'Transform',
    description: 'Uniform scale (both X and Y)',
    defaultValue: '1',
    valueType: 'number',
    relatedProperties: ['scaleX', 'scaleY'],
  },
  {
    name: 'scaleX',
    category: 'Transform',
    description: 'Horizontal scale',
    defaultValue: '1',
    valueType: 'number',
    relatedProperties: ['scale', 'scaleY'],
  },
  {
    name: 'scaleY',
    category: 'Transform',
    description: 'Vertical scale',
    defaultValue: '1',
    valueType: 'number',
    relatedProperties: ['scale', 'scaleX'],
  },
  {
    name: 'rotation',
    category: 'Transform',
    description: 'Rotation in degrees',
    defaultValue: '0',
    valueType: 'number',
    relatedProperties: ['rotationX', 'rotationY', 'rotationZ'],
  },
  {
    name: 'rotationX',
    category: 'Transform',
    description: 'X-axis rotation in degrees (3D)',
    defaultValue: '0',
    valueType: 'number',
    relatedProperties: ['rotation', 'rotationY', 'rotationZ'],
  },
  {
    name: 'rotationY',
    category: 'Transform',
    description: 'Y-axis rotation in degrees (3D)',
    defaultValue: '0',
    valueType: 'number',
    relatedProperties: ['rotation', 'rotationX', 'rotationZ'],
  },
  {
    name: 'rotationZ',
    category: 'Transform',
    description: 'Z-axis rotation in degrees (3D)',
    defaultValue: '0',
    valueType: 'number',
    relatedProperties: ['rotation', 'rotationX', 'rotationY'],
  },
  {
    name: 'skewX',
    category: 'Transform',
    description: 'Horizontal skew in degrees',
    defaultValue: '0',
    valueType: 'number',
    relatedProperties: ['skewY'],
  },
  {
    name: 'skewY',
    category: 'Transform',
    description: 'Vertical skew in degrees',
    defaultValue: '0',
    valueType: 'number',
    relatedProperties: ['skewX'],
  },
  {
    name: 'transformOrigin',
    category: 'Transform',
    description: 'Transform origin point (e.g., "center center", "50% 50%")',
    defaultValue: '50% 50%',
    valueType: 'string',
  },

  // Visual Properties
  {
    name: 'opacity',
    category: 'Visual',
    description: 'Opacity (0 = transparent, 1 = opaque)',
    defaultValue: '1',
    valueType: 'number',
    relatedProperties: ['autoAlpha'],
  },
  {
    name: 'autoAlpha',
    category: 'Visual',
    description: 'Opacity + visibility (GSAP shorthand)',
    defaultValue: '1',
    valueType: 'number',
    relatedProperties: ['opacity'],
  },
  {
    name: 'backgroundColor',
    category: 'Visual',
    description: 'Background color (hex, rgb, or color name)',
    defaultValue: '#ffffff',
    valueType: 'color',
  },
  {
    name: 'color',
    category: 'Visual',
    description: 'Text color (hex, rgb, or color name)',
    defaultValue: '#000000',
    valueType: 'color',
  },
  {
    name: 'borderColor',
    category: 'Visual',
    description: 'Border color (hex, rgb, or color name)',
    defaultValue: '#000000',
    valueType: 'color',
  },

  // Layout Properties
  {
    name: 'width',
    category: 'Layout',
    description: 'Element width (px or %)',
    defaultValue: '100',
    valueType: 'number',
  },
  {
    name: 'height',
    category: 'Layout',
    description: 'Element height (px or %)',
    defaultValue: '100',
    valueType: 'number',
  },

  // Filter Properties
  {
    name: 'blur',
    category: 'Filter',
    description: 'Blur filter in pixels',
    defaultValue: '0',
    valueType: 'number',
  },
  {
    name: 'brightness',
    category: 'Filter',
    description: 'Brightness filter (1 = normal)',
    defaultValue: '1',
    valueType: 'number',
  },
  {
    name: 'contrast',
    category: 'Filter',
    description: 'Contrast filter (1 = normal)',
    defaultValue: '1',
    valueType: 'number',
  },
  {
    name: 'saturate',
    category: 'Filter',
    description: 'Saturation filter (1 = normal)',
    defaultValue: '1',
    valueType: 'number',
  },
];

export const PROPERTY_CATEGORIES = Array.from(
  new Set(GSAP_PROPERTIES.map((p) => p.category))
);

export const getPropertiesByCategory = (category: string): PropertyDefinition[] => {
  return GSAP_PROPERTIES.filter((p) => p.category === category);
};

export const getPropertyDefinition = (propertyName: string): PropertyDefinition | undefined => {
  return GSAP_PROPERTIES.find((p) => p.name === propertyName);
};
