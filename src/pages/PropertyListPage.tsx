/**
 * Property List Page
 * 모든 GSAP 속성 목록을 카테고리별로 표시
 */

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { GSAP_PROPERTIES, PROPERTY_CATEGORIES, getPropertiesByCategory } from '../constants/gsapProperties';
import styles from '../styles/PropertyListPage.module.scss';

export const PropertyListPage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const filteredProperties = selectedCategory === 'All'
    ? GSAP_PROPERTIES
    : getPropertiesByCategory(selectedCategory);

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerActions}>
          <Link to="/playground" className={styles.playgroundLink}>
            🎮 Timeline Playground
          </Link>
        </div>
        <h1>GSAP Property Explorer</h1>
        <p>타임라인으로 표현 가능한 GSAP 애니메이션 속성들을 탐색하세요</p>
      </header>

      <div className={styles.categoryFilter}>
        <button
          className={`${styles.categoryBtn} ${selectedCategory === 'All' ? styles.active : ''}`}
          onClick={() => setSelectedCategory('All')}
        >
          All ({GSAP_PROPERTIES.length})
        </button>
        {PROPERTY_CATEGORIES.map((category) => {
          const count = getPropertiesByCategory(category).length;
          return (
            <button
              key={category}
              className={`${styles.categoryBtn} ${selectedCategory === category ? styles.active : ''}`}
              onClick={() => setSelectedCategory(category)}
            >
              {category} ({count})
            </button>
          );
        })}
      </div>

      <div className={styles.propertyGrid}>
        {filteredProperties.map((property) => (
          <Link
            key={property.name}
            to={`/property/${property.name}`}
            className={styles.propertyCard}
          >
            <div className={styles.propertyHeader}>
              <h3>{property.name}</h3>
              <span className={styles.categoryBadge}>{property.category}</span>
            </div>
            <p className={styles.description}>{property.description}</p>
            <div className={styles.propertyFooter}>
              <span className={styles.valueType}>{property.valueType}</span>
              <span className={styles.defaultValue}>Default: {property.defaultValue}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};
