import { useEffect, useRef, useState } from "react";
import type { Subscription } from "rxjs";
import {
  type CourseState,
  _fetchCurrentCourse,
  _currentCourseId$,
  _refreshCourse$,
  setCurrentCourseId,
  refreshCourse,
} from "./courseState";

/**
 * React hook that subscribes to the current course state.
 *
 * This bridges the RxJS observable world into React:
 * - Manages subscription lifecycle with useEffect
 * - Stores observable output in useState
 * - Cleans up subscription on unmount
 *
 * Discussion point: Is this pattern better or worse than useQuery from Apollo?
 * What about libraries like @react-rxjs/core's `bind()`?
 */
export function useCurrentCourse(courseId: string): CourseState {
  const [state, setState] = useState<CourseState>({
    data: undefined,
    loading: true,
    error: undefined,
  });
  const subRef = useRef<Subscription | null>(null);

  useEffect(() => {
    setCurrentCourseId(courseId);

    subRef.current = _fetchCurrentCourse(
      _currentCourseId$,
      _refreshCourse$
    ).subscribe({
      next: setState,
      error: (err) =>
        setState({ data: undefined, loading: false, error: err }),
    });

    return () => {
      subRef.current?.unsubscribe();
    };
  }, [courseId]);

  return state;
}

export { refreshCourse, setCurrentCourseId };
