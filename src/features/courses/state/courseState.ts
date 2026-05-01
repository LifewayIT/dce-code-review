import {
  BehaviorSubject,
  combineLatest,
  concatMap,
  defer,
  filter,
  map,
  merge,
  type Observable,
  of,
  scan,
  startWith,
  tap,
} from "rxjs";
import { createSignal } from "@react-rxjs/utils";
import { fetchCourseById } from "../api/queries";
import type { Course } from "../types";
import { loadCourseVideos } from "../../video/state/videoState";

const LOG_PREFIX = "[COURSE]";

// --- Current Course State ---

export interface CourseLoadedState {
  readonly data: Course;
  readonly loading: false;
  readonly error: undefined;
}

export interface CourseLoadingState {
  readonly data: undefined;
  readonly loading: true;
  readonly error: undefined;
}

export interface CourseErrorState {
  readonly data: undefined;
  readonly loading: false;
  readonly error: Error;
}

export type CourseState = CourseLoadedState | CourseLoadingState | CourseErrorState;

const _currentCourseId$ = new BehaviorSubject<string | undefined>(undefined);
const [_refreshCourse$, refreshCourse] = createSignal();

/**
 * Sets the active course ID. This triggers the fetch pipeline.
 */
const setCurrentCourseId = (id: string) => _currentCourseId$.next(id);

/**
 * Fetches the current course when the course ID changes or a refresh is requested.
 *
 * Pattern:
 * - merge(courseIdChanges, refreshRequests) → concatMap(fetch) → scan(accumulate)
 * - LOADING state emitted before fetch, then result merged in via scan
 * - On success, side-effects load videos into the video state store
 */
const _fetchCurrentCourse = (
  currentCourseId$: Observable<string | undefined>,
  refreshCourse$: Observable<void>
): Observable<CourseState> =>
  merge(
    currentCourseId$.pipe(
      filter((id): id is string => typeof id === "string"),
      map((id) => ({ id, isRefresh: false }))
    ),
    refreshCourse$.pipe(
      map(() => ({
        id: _currentCourseId$.getValue() as string,
        isRefresh: true,
      })),
      filter(({ id }) => typeof id === "string")
    )
  ).pipe(
    concatMap(({ id, isRefresh }) =>
      merge(
        isRefresh
          ? of({ loading: true, data: undefined, error: undefined } as CourseLoadingState)
          : of({ loading: true, data: undefined, error: undefined } as CourseLoadingState),
        defer(async () => {
          console.debug(LOG_PREFIX, `Fetching course ${id}...`);
          const course = await fetchCourseById(id);
          if (!course) {
            throw new Error(`Course ${id} not found`);
          }
          return course;
        }).pipe(
          tap((course) => {
            // Side effect: load lesson videos into video state
            loadCourseVideos(course);
          }),
          map(
            (course): CourseLoadedState => ({
              data: course,
              loading: false,
              error: undefined,
            })
          )
        )
      )
    ),
    scan((acc, value) => ({
      ...acc,
      ...value,
    })),
    startWith({
      data: undefined,
      loading: false,
      error: undefined,
    } as CourseLoadingState)
  );

export {
  _currentCourseId$,
  _fetchCurrentCourse,
  _refreshCourse$,
  refreshCourse,
  setCurrentCourseId,
};
