export interface VideoProgressEvent {
  readonly id: string;
  readonly playheadSeconds: number;
  readonly isCasting?: boolean;
}

export interface BaseVideoState {
  readonly id: string;
}
