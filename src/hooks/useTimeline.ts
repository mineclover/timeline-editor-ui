/**
 * useTimeline Hook
 * GSAP Timeline 생성, 재생 제어 및 시간 추적
 */

import { useEffect, useRef, useState, useCallback } from 'react';
import { TimelineManager } from '../utils/TimelineManager';
import { calculateTimelineDuration } from '../utils/durationCalculator';
import type { KeyframeTimeline } from '../types/timeline';

interface UseTimelineOptions {
  timeline: KeyframeTimeline;
  targets: Record<string, HTMLElement>;
}

interface UseTimelineReturn {
  currentTime: number;
  duration: number;
  playing: boolean;
  play: () => void;
  pause: () => void;
  restart: () => void;
  seek: (time: number) => void;
}

export function useTimeline({ timeline, targets }: UseTimelineOptions): UseTimelineReturn {
  const [currentTime, setCurrentTime] = useState(0);
  const [playing, setPlaying] = useState(false);

  const managerRef = useRef<TimelineManager | null>(null);
  const gsapTimelineRef = useRef<any>(null);
  const animationFrameRef = useRef<number | undefined>(undefined);

  // Initialize manager on mount
  useEffect(() => {
    managerRef.current = new TimelineManager();

    return () => {
      if (managerRef.current) {
        managerRef.current.destroy();
      }
    };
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
    };
  }, [timeline, targets]);

  // GSAP timeline의 실제 duration을 사용하되, 없으면 JSON에서 계산
  const duration = gsapTimelineRef.current?.duration() ?? calculateTimelineDuration(timeline);

  // 타임라인 컨트롤
  const play = useCallback(() => {
    if (gsapTimelineRef.current) {
      gsapTimelineRef.current.play();
      setPlaying(true);
    }
  }, []);

  const pause = useCallback(() => {
    if (gsapTimelineRef.current) {
      gsapTimelineRef.current.pause();
      setPlaying(false);
    }
  }, []);

  const restart = useCallback(() => {
    if (gsapTimelineRef.current) {
      gsapTimelineRef.current.restart();
      setPlaying(true);
    }
  }, []);

  const seek = useCallback((time: number) => {
    if (gsapTimelineRef.current) {
      gsapTimelineRef.current.seek(time);
      setCurrentTime(time);
    }
  }, []);

  return {
    currentTime,
    duration,
    playing,
    play,
    pause,
    restart,
    seek,
  };
}
