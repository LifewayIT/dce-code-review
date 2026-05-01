import {
  BehaviorSubject,
  concatAll,
  map,
  type Observable,
  ReplaySubject,
  scan,
  shareReplay,
  startWith,
  Subject,
} from "rxjs";
import { combineKeys, createSignal, mergeWithKey, partitionByKey } from "@react-rxjs/utils";
import { subscribeObservable } from "../../../utils/rxjs";
import type { Course, Lesson } from "../types";

// --- Video State Item ---
// Represents a loaded video entity in the reactive state map

export interface VideoStateItem {
  readonly id: string;
  readonly title: string;
  readonly description?: string;
  readonly thumbnailUrl?: string;
  readonly durationSeconds?: number;
  readonly metadata?: Record<string, unknown>;
}

// --- Signals ---

const currentVideoId$ = new BehaviorSubject<string | undefined>(undefined);
const setCurrentVideoId = (id: string | undefined) => currentVideoId$.next(id);

const [addVideos$, addVideos] = createSignal<VideoStateItem[]>();

type AddVideosAction = typeof addVideos$;

/**
 * Merges all video-related actions into a single keyed stream.
 *
 * This follows the partitionByKey + scan pattern:
 * 1. Multiple action streams are merged with type tags
 * 2. Events are partitioned by entity ID
 * 3. Each partition reduces its own state via scan
 *
 * This is the core reactive pattern used throughout the app.
 */
const _createVideoActions = (addVideos$: AddVideosAction) =>
  mergeWithKey({
    addVideo: addVideos$.pipe(concatAll()),
  });

const videoActions$ = _createVideoActions(addVideos$);
type VideoActions = typeof videoActions$;

const _listenForVideoStateActions = (videoActions$: VideoActions) =>
  partitionByKey(
    videoActions$,
    (event) => event.payload.id,
    (event$, id) =>
      event$.pipe(
        scan((state, action): VideoStateItem => {
          switch (action.type) {
            case "addVideo": {
              return { ...action.payload };
            }
            default: {
              return state;
            }
          }
        }, { id } as VideoStateItem)
      )
  );

const [videoMap, keyChanges$] = _listenForVideoStateActions(videoActions$);

const videoMap$: Observable<Map<string, VideoStateItem>> = combineKeys(
  keyChanges$,
  videoMap
).pipe(startWith(new Map<string, VideoStateItem>()));

// Always-subscribed subject so downstream hooks don't hit SUSPENSE
const _videoMapSubject$ = new ReplaySubject<Map<string, VideoStateItem>>(1);
subscribeObservable(videoMap$, _videoMapSubject$);

/**
 * Derives the current video from the video ID + video map.
 * Uses combineLatest to react to either changing.
 */
const getCurrentVideo = (
  currentVideoId$: Observable<string | undefined>,
  videoMap$: Observable<Map<string, VideoStateItem>>
) => {
  const { combineLatest } = require("rxjs");
  return combineLatest([currentVideoId$, videoMap$]).pipe(
    map(([videoId, videoMap]: [string | undefined, Map<string, VideoStateItem>]) => {
      if (typeof videoId === "string") {
        return videoMap.get(videoId);
      }
      return undefined;
    }),
    shareReplay({ bufferSize: 1, refCount: false })
  );
};

const currentVideo$ = getCurrentVideo(currentVideoId$, _videoMapSubject$);

/**
 * Loads lessons from a course into the video state.
 * In production this happens when a study is fetched from the API.
 */
function loadCourseVideos(course: Course) {
  const videos: VideoStateItem[] = course.lessons.map((lesson) => ({
    id: lesson.videoId,
    title: lesson.title,
    description: lesson.description,
    thumbnailUrl: lesson.thumbnailUrl,
    durationSeconds: lesson.durationSeconds,
    metadata: {
      lessonId: lesson.id,
      courseId: course.id,
    },
  }));
  addVideos(videos);
}

export {
  addVideos,
  currentVideo$,
  currentVideoId$,
  getCurrentVideo,
  loadCourseVideos,
  setCurrentVideoId,
  _videoMapSubject$,
  _createVideoActions,
  _listenForVideoStateActions,
};
