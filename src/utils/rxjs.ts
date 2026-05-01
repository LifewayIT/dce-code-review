import type { Observable, Observer } from "rxjs";

/**
 * Subscribes an observable to an observer and keeps the subscription alive.
 *
 * This is used to bridge "always-on" observable streams to ReplaySubjects
 * that downstream React hooks can subscribe to without hitting SUSPENSE.
 *
 * In production, this also handles error logging and subscription tracking.
 *
 * Discussion point: This creates subscriptions that never unsubscribe.
 * Is that a memory leak? When is it appropriate?
 */
export function subscribeObservable<T>(
  source: Observable<T>,
  observer?: Partial<Observer<T>> | ((value: T) => void)
) {
  if (typeof observer === "function") {
    return source.subscribe({ next: observer });
  }
  return source.subscribe(observer ?? {});
}
