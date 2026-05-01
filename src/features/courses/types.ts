import { z } from "zod";

// --- Domain Types ---

export interface Course {
  readonly id: string;
  readonly title: string;
  readonly authors: string[];
  readonly description: string;
  readonly thumbnailUrl: string;
  readonly posterUrl: string;
  readonly category: string;
  readonly lessons: Lesson[];
}

export interface Lesson {
  readonly id: string;
  readonly title: string;
  readonly description: string;
  readonly durationSeconds: number;
  readonly videoId: string;
  readonly thumbnailUrl: string;
}

// --- Relay Pagination Types ---

export interface PageInfo {
  readonly hasNextPage: boolean;
  readonly hasPreviousPage: boolean;
  readonly startCursor: string | null;
  readonly endCursor: string | null;
}

export interface CourseEdge {
  readonly cursor: string;
  readonly addedAt: string;
  readonly node: {
    readonly id: string;
    readonly asset: Course;
  };
}

export interface CourseConnection {
  readonly edges: CourseEdge[];
  readonly pageInfo: PageInfo;
}

// --- Sort Types ---

export enum LibrarySortType {
  AddedAtDesc = "ADDED_AT_DESC",
  AddedAtAsc = "ADDED_AT_ASC",
  TitleAsc = "TITLE_ASC",
  TitleDesc = "TITLE_DESC",
}

// --- Zod Validation (API boundary) ---

export const LessonSchema = z.object({
  id: z.string(),
  title: z.string(),
  description: z.string(),
  durationSeconds: z.number(),
  videoId: z.string(),
  thumbnailUrl: z.string(),
});

export const CourseSchema = z.object({
  id: z.string(),
  title: z.string(),
  authors: z.array(z.string()),
  description: z.string(),
  thumbnailUrl: z.string(),
  posterUrl: z.string(),
  category: z.string(),
  lessons: z.array(LessonSchema),
});

export const CourseEdgeSchema = z.object({
  cursor: z.string(),
  addedAt: z.string(),
  node: z.object({
    id: z.string(),
    asset: CourseSchema,
  }),
});
