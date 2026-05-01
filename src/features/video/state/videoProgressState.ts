import {
  BehaviorSubject,
  catchError,
  combineLatest,
  EMPTY,
  filter,
  map,
  type Observable,
  pairwise,
  scan,
  shareReplay,
  startWith,
  tap,
  throttleTime,
  merge,
} from "rxjs";
import {
  combineKeys,
  createSignal,
  mergeWithKey,
  partitionByKey,
} from "@react-rxjs/utils";
import { subscribeObservable } from "../../../utils/rxjs";
import { calculatePercentage } from "../../../utils/math";

const LOG_PREFIX = "[VIDEO_PROGRESS]";

// --- Types ---

export interface VideoProgressStateItem {
  readonly id: string;
  readonly durationSeconds: number;
  readonly playheadSeconds: number;
  readonly progressPercentage: number;
  readonly isCasting: boolean;
  readonly lastUpdate: string;
}

interface SetPlayheadOptions {
  readonly videoId: string;
  readonly playheadSeconds: number;
  readonly isCasting?: boolean;
}

interface UpdateDurationOptions {
  readonly videoId: string;
  readonly durationSeconds: number;
}

export interface VideoProgressInput {
  readonly videoId: string;
  readonly progress: VideoProgressStateItem;
}

// --- Signals ---

const [addVideoProgress$, addVideoProgress] =
  createSignal<VideoProgressInput>();
const [forceAddVideoProgress$, forceAddVideoProgress] =
  createSignal<VideoProgressInput>();
const [videoPlayheadUpdate$, setVideoPlayhead] =
  createSignal<SetPlayheadOptions>();
const [updateVideoDuration$, updateVideoDuration] =
  createSignal<UpdateDurationOptions>();

// --- State Calculation ---

const calculateNewState = (
  state: VideoProgressStateItem,
  playheadSeconds: number,
  durationSeconds: number,
  isCasting = false
): VideoProgressStateItem => ({
  ...state,
  progressPercentage: calculatePercentage(playheadSeconds, durationSeconds, 2),
  lastUpdate: new Date().toISOString(),
  durationSeconds,
  playheadSeconds,
  isCasting,
});

/**
 * Merges all progress-related actions into a keyed stream.
 * Same partitionByKey + scan pattern as videoState.
 */
const _createVideoProgressActions = (
  addVideo$: Observable<VideoProgressInput>,
  setVideoPlayhead$: Observable<SetPlayheadOptions>,
  updateVideoDuration$: Observable<UpdateDurationOptions>
) =>
  mergeWithKey({
    addVideo: addVideo$,
    setVideoPlayhead: setVideoPlayhead$,
    updateVideoDuration: updateVideoDuration$,
  });

const videoProgressActions$ = _createVideoProgressActions(
  merge(addVideoProgress$, forceAddVideoProgress$),
  videoPlayheadUpdate$,
  updateVideoDuration$
);

type VideoProgressActions = typeof videoProgressActions$;

const _listenForVideoStateActions = (actions$: VideoProgressActions) =>
  partitionByKey(
    actions$,
    (event) => event.payload.videoId,
    (event$, id) =>
      event$.pipe(
        scan((state, action): VideoProgressStateItem => {
          switch (action.type) {
            case "addVideo": {
              return calculateNewState(
                state,
                action.payload.progress.playheadSeconds,
                action.payload.progress.durationSeconds,
                action.payload.progress.isCasting
              );
            }
            case "setVideoPlayhead": {
              return calculateNewState(
                state,
                action.payload.playheadSeconds,
                state?.durationSeconds ?? 0,
                action.payload.isCasting
              );
            }
            case "updateVideoDuration": {
              return calculateNewState(
                state,
                state?.playheadSeconds ?? 0,
                action.payload.durationSeconds
              );
            }
            default: {
              return state;
            }
          }
        }, { id } as VideoProgressStateItem)
      )
  );

const [videoMap, _videoProgressKeyChanges$] =
  _listenForVideoStateActions(videoProgressActions$);

const videoProgressMap$: Observable<Map<string, VideoProgressStateItem>> =
  combineKeys(_videoProgressKeyChanges$, videoMap).pipe(
    startWith(new Map<string, VideoProgressStateItem>())
  );

/**
 * Derives progress for the currently-active video.
 */
const getCurrentVideoProgress = (
  currentVideoId$: Observable<string | undefined>,
  videoProgressMap$: Observable<Map<string, VideoProgressStateItem>>
): Observable<VideoProgressStateItem | undefined> =>
  combineLatest([currentVideoId$, videoProgressMap$]).pipe(
    map(([videoId, videoMap]) => {
      if (typeof videoId === "string") {
        return videoMap.get(videoId);
      }
      return undefined;
    }),
    shareReplay({ bufferSize: 1, refCount: false })
  );

// --- Progress Sync ---
// In production, this sends engagement events to an analytics backend
// and syncs progress to the event store via GraphQL mutation.

const SYNC_THROTTLE_MS = 10_000;

const initializeVideoProgressState = (
  currentVideoId$: Observable<string | undefined>
) => {
  const currentVideoProgress$ = getCurrentVideoProgress(
    currentVideoId$,
    videoProgressMap$
  );

  subscribeObservable(
    currentVideoProgress$.pipe(
      pairwise(),
      filter(
        ([prev, current]) =>
          prev?.id === current?.id &&
          prev?.playheadSeconds !== current?.playheadSeconds &&
          current?.playheadSeconds !== 0
      ),
      map(([, current]) => current),
      filter(Boolean),
      throttleTime(SYNC_THROTTLE_MS),
      tap((progress) => {
        console.debug(
          LOG_PREFIX,
          `Syncing progress: ${progress.id} @ ${progress.playheadSeconds}s (${progress.progressPercentage}%)`
        );
        // In production: call updateLessonProgress mutation here
      }),
      catchError((err: unknown) => {
        console.error(LOG_PREFIX, "Failed to sync video progress.", err);
        return EMPTY;
      })
    )
  );
};

// --- Playhead Override (for seek) ---

const _overrideVideoProgress$ = new BehaviorSubject<
  SetPlayheadOptions | undefined
>(undefined);

const skipToTime = (opts: SetPlayheadOptions) => {
  _overrideVideoProgress$.next(opts);
  const timeout = setTimeout(() => {
    const currentVal = _overrideVideoProgress$.getValue();
    if (
      currentVal?.playheadSeconds === opts.playheadSeconds &&
      currentVal?.videoId === opts.videoId
    ) {
      _overrideVideoProgress$.next(undefined);
    }
  }, 1000);
  return () => clearTimeout(timeout);
};

export {
  addVideoProgress,
  addVideoProgress$,
  forceAddVideoProgress,
  getCurrentVideoProgress,
  initializeVideoProgressState,
  setVideoPlayhead,
  skipToTime,
  updateVideoDuration,
  videoProgressMap$,
  _overrideVideoProgress$,
};
