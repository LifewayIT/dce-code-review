import { useEffect, useRef, useState } from "react";
import {
  BehaviorSubject,
  combineLatest,
  distinctUntilChanged,
  filter,
  map,
  type Subscription,
  withLatestFrom,
} from "rxjs";
import type { VideoStateItem } from "./videoState";
import { _videoMapSubject$, currentVideoId$ } from "./videoState";
import {
  getCurrentVideoProgress,
  videoProgressMap$,
  type VideoProgressStateItem,
  _overrideVideoProgress$,
} from "./videoProgressState";
import { calculatePercentage } from "../../../utils/math";

/**
 * React hook to get video progress for a specific video ID.
 * Bridges the RxJS world into React's useState.
 */
export const useVideoProgressWithId = (
  id: string | undefined
): VideoProgressStateItem | undefined => {
  const [progress, setProgress] = useState<VideoProgressStateItem | undefined>(
    undefined
  );
  const videoIdRef$ = useRef(new BehaviorSubject<string | undefined>(id));
  const subRef = useRef<Subscription | null>(null);

  useEffect(() => {
    videoIdRef$.current.next(id);
  }, [id]);

  useEffect(() => {
    subRef.current = videoProgressMap$
      .pipe(
        withLatestFrom(videoIdRef$.current),
        map(([v, id]) => (typeof id !== "undefined" ? v.get(id) : undefined))
      )
      .subscribe({ next: setProgress });

    return () => {
      subRef.current?.unsubscribe();
    };
  }, []);

  return progress;
};

/**
 * Hook for the currently-playing video's progress.
 * Merges real-time progress with seek overrides.
 */
export const useActiveVideoProgress = (): VideoProgressStateItem | undefined => {
  const [progress, setProgress] = useState<VideoProgressStateItem | undefined>(
    undefined
  );
  const subRef = useRef<Subscription | null>(null);

  useEffect(() => {
    const currentProgress$ = getCurrentVideoProgress(
      currentVideoId$,
      videoProgressMap$
    );

    subRef.current = combineLatest([
      currentVideoId$,
      currentProgress$,
      _overrideVideoProgress$.pipe(
        distinctUntilChanged(
          (a, b) =>
            a === b ||
            (a != null &&
              b != null &&
              a.videoId === b.videoId &&
              a.playheadSeconds === b.playheadSeconds)
        )
      ),
    ])
      .pipe(
        filter(([id]) => typeof id === "string"),
        map(([id, current, override]): VideoProgressStateItem => {
          if (override) {
            return {
              ...current,
              ...override,
              id: id as string,
              durationSeconds: current?.durationSeconds ?? 0,
              isCasting: false,
              progressPercentage: calculatePercentage(
                override.playheadSeconds,
                current?.durationSeconds ?? 0
              ),
              lastUpdate: new Date().toISOString(),
            };
          } else if (current) {
            return { ...current };
          }
          return {
            id: id as string,
            durationSeconds: 0,
            lastUpdate: new Date().toISOString(),
            playheadSeconds: 0,
            progressPercentage: 0,
            isCasting: false,
          };
        })
      )
      .subscribe({ next: setProgress });

    return () => {
      subRef.current?.unsubscribe();
    };
  }, []);

  return progress;
};

/**
 * Hook to get video metadata by ID.
 */
export const useVideoWithId = (
  id: string
): VideoStateItem | undefined => {
  const [videoState, setVideoState] = useState<VideoStateItem>();
  const currentIdRef$ = useRef(new BehaviorSubject<string>(id));
  const subRef = useRef<Subscription | null>(null);

  useEffect(() => {
    currentIdRef$.current.next(id);
  }, [id]);

  useEffect(() => {
    subRef.current = _videoMapSubject$
      .pipe(
        withLatestFrom(currentIdRef$.current),
        map(([v, id]) => v.get(id)),
        filter(Boolean)
      )
      .subscribe({ next: setVideoState });

    return () => {
      subRef.current?.unsubscribe();
    };
  }, []);

  return videoState;
};
