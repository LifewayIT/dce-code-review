import type {
  Course,
  CourseConnection,
  CourseEdge,
  LibrarySortType,
} from "../types";

// --- Mock Data ---
// In production, these would be GraphQL queries hitting a managed GraphQL API.
// The mock data follows the same Relay connection shape.

const MOCK_COURSES: Course[] = [
  {
    id: "course-1",
    title: "Introduction to Leadership",
    authors: ["Sarah Mitchell", "David Park"],
    description:
      "A comprehensive course on foundational leadership principles for new and experienced leaders.",
    thumbnailUrl: "https://picsum.photos/seed/course1/300/200",
    posterUrl: "https://picsum.photos/seed/course1poster/800/400",
    category: "Leadership",
    lessons: [
      {
        id: "lesson-1-1",
        title: "What Makes a Leader",
        description: "Exploring the core qualities that define effective leadership.",
        durationSeconds: 1820,
        videoId: "video-1-1",
        thumbnailUrl: "https://picsum.photos/seed/l11/300/200",
      },
      {
        id: "lesson-1-2",
        title: "Communication Fundamentals",
        description: "How to communicate with clarity and empathy.",
        durationSeconds: 2100,
        videoId: "video-1-2",
        thumbnailUrl: "https://picsum.photos/seed/l12/300/200",
      },
      {
        id: "lesson-1-3",
        title: "Building Trust",
        description: "The foundation of every strong team starts with trust.",
        durationSeconds: 1560,
        videoId: "video-1-3",
        thumbnailUrl: "https://picsum.photos/seed/l13/300/200",
      },
      {
        id: "lesson-1-4",
        title: "Conflict Resolution",
        description: "Turning disagreements into productive conversations.",
        durationSeconds: 1980,
        videoId: "video-1-4",
        thumbnailUrl: "https://picsum.photos/seed/l14/300/200",
      },
    ],
  },
  {
    id: "course-2",
    title: "Effective Team Building",
    authors: ["Rachel Torres"],
    description:
      "Learn strategies for creating cohesive, high-performing teams.",
    thumbnailUrl: "https://picsum.photos/seed/course2/300/200",
    posterUrl: "https://picsum.photos/seed/course2poster/800/400",
    category: "Management",
    lessons: [
      {
        id: "lesson-2-1",
        title: "Team Dynamics",
        description: "Understanding the phases of team development.",
        durationSeconds: 2400,
        videoId: "video-2-1",
        thumbnailUrl: "https://picsum.photos/seed/l21/300/200",
      },
      {
        id: "lesson-2-2",
        title: "Delegation Strategies",
        description: "How to delegate effectively without micromanaging.",
        durationSeconds: 1680,
        videoId: "video-2-2",
        thumbnailUrl: "https://picsum.photos/seed/l22/300/200",
      },
    ],
  },
  {
    id: "course-3",
    title: "Public Speaking Mastery",
    authors: ["James Chen"],
    description: "Overcome stage fright and deliver compelling presentations.",
    thumbnailUrl: "https://picsum.photos/seed/course3/300/200",
    posterUrl: "https://picsum.photos/seed/course3poster/800/400",
    category: "Communication",
    lessons: [
      {
        id: "lesson-3-1",
        title: "Overcoming Anxiety",
        description:
          "Practical techniques to manage pre-presentation nerves.",
        durationSeconds: 1440,
        videoId: "video-3-1",
        thumbnailUrl: "https://picsum.photos/seed/l31/300/200",
      },
      {
        id: "lesson-3-2",
        title: "Storytelling Techniques",
        description: "How to weave narratives that captivate your audience.",
        durationSeconds: 1920,
        videoId: "video-3-2",
        thumbnailUrl: "https://picsum.photos/seed/l32/300/200",
      },
      {
        id: "lesson-3-3",
        title: "Slide Design Principles",
        description: "Less is more: creating visual aids that support your message.",
        durationSeconds: 1200,
        videoId: "video-3-3",
        thumbnailUrl: "https://picsum.photos/seed/l33/300/200",
      },
    ],
  },
  {
    id: "course-4",
    title: "Data-Driven Decision Making",
    authors: ["Priya Sharma", "Alex Wong"],
    description: "Learn to leverage data for strategic business decisions.",
    thumbnailUrl: "https://picsum.photos/seed/course4/300/200",
    posterUrl: "https://picsum.photos/seed/course4poster/800/400",
    category: "Analytics",
    lessons: [
      {
        id: "lesson-4-1",
        title: "Understanding Metrics",
        description: "Identifying the right KPIs for your goals.",
        durationSeconds: 2040,
        videoId: "video-4-1",
        thumbnailUrl: "https://picsum.photos/seed/l41/300/200",
      },
      {
        id: "lesson-4-2",
        title: "A/B Testing Fundamentals",
        description: "Designing experiments that yield actionable insights.",
        durationSeconds: 1800,
        videoId: "video-4-2",
        thumbnailUrl: "https://picsum.photos/seed/l42/300/200",
      },
    ],
  },
  {
    id: "course-5",
    title: "Emotional Intelligence at Work",
    authors: ["Maria Gonzalez"],
    description:
      "Develop the self-awareness and empathy skills that drive career success.",
    thumbnailUrl: "https://picsum.photos/seed/course5/300/200",
    posterUrl: "https://picsum.photos/seed/course5poster/800/400",
    category: "Personal Development",
    lessons: [
      {
        id: "lesson-5-1",
        title: "Self-Awareness",
        description: "Recognizing your emotional patterns and triggers.",
        durationSeconds: 1500,
        videoId: "video-5-1",
        thumbnailUrl: "https://picsum.photos/seed/l51/300/200",
      },
      {
        id: "lesson-5-2",
        title: "Empathy in Practice",
        description: "Active listening and perspective-taking exercises.",
        durationSeconds: 1740,
        videoId: "video-5-2",
        thumbnailUrl: "https://picsum.photos/seed/l52/300/200",
      },
      {
        id: "lesson-5-3",
        title: "Managing Difficult Conversations",
        description: "Navigate tough talks with grace and clarity.",
        durationSeconds: 2160,
        videoId: "video-5-3",
        thumbnailUrl: "https://picsum.photos/seed/l53/300/200",
      },
    ],
  },
  {
    id: "course-6",
    title: "Design Thinking Workshop",
    authors: ["Olivia Kim", "Tom Bradley"],
    description:
      "Apply human-centered design to solve complex problems creatively.",
    thumbnailUrl: "https://picsum.photos/seed/course6/300/200",
    posterUrl: "https://picsum.photos/seed/course6poster/800/400",
    category: "Innovation",
    lessons: [
      {
        id: "lesson-6-1",
        title: "Empathize & Define",
        description:
          "Understanding user needs and framing the right problem.",
        durationSeconds: 1860,
        videoId: "video-6-1",
        thumbnailUrl: "https://picsum.photos/seed/l61/300/200",
      },
      {
        id: "lesson-6-2",
        title: "Ideate & Prototype",
        description: "Rapid brainstorming and low-fidelity prototyping.",
        durationSeconds: 2280,
        videoId: "video-6-2",
        thumbnailUrl: "https://picsum.photos/seed/l62/300/200",
      },
    ],
  },
];

// --- Simulated API ---

const PAGE_SIZE = 4;

function buildCourseEdges(courses: Course[]): CourseEdge[] {
  return courses.map((course, i) => ({
    cursor: `cursor-${i}`,
    addedAt: new Date(Date.now() - i * 86400000).toISOString(),
    node: {
      id: course.id,
      asset: course,
    },
  }));
}

const allEdges = buildCourseEdges(MOCK_COURSES);

/**
 * Simulates a paginated GraphQL query.
 * In production, this would be an Apollo useQuery against a managed GraphQL API.
 *
 * Uses Relay cursor-based pagination throughout.
 */
export async function fetchCourseLibrary(
  cursor?: string,
  _sortBy?: LibrarySortType
): Promise<CourseConnection> {
  // simulate network delay
  await new Promise((resolve) => setTimeout(resolve, 600));

  const startIndex = cursor
    ? allEdges.findIndex((e) => e.cursor === cursor) + 1
    : 0;

  const pageEdges = allEdges.slice(startIndex, startIndex + PAGE_SIZE);
  const hasNextPage = startIndex + PAGE_SIZE < allEdges.length;

  return {
    edges: pageEdges,
    pageInfo: {
      hasNextPage,
      hasPreviousPage: startIndex > 0,
      startCursor: pageEdges[0]?.cursor ?? null,
      endCursor: pageEdges[pageEdges.length - 1]?.cursor ?? null,
    },
  };
}

/**
 * Simulates fetching a single course by ID.
 * In production: Apollo query with cache-first policy.
 */
export async function fetchCourseById(
  courseId: string
): Promise<Course | null> {
  await new Promise((resolve) => setTimeout(resolve, 400));
  return MOCK_COURSES.find((c) => c.id === courseId) ?? null;
}

/**
 * Simulates saving video progress.
 * In production: GraphQL mutation → API → Lambda → Event Store.
 */
export async function updateLessonProgress(
  _courseId: string,
  _lessonId: string,
  position: number,
  duration: number
): Promise<{ position: number; duration: number; complete: boolean }> {
  await new Promise((resolve) => setTimeout(resolve, 200));
  return {
    position,
    duration,
    complete: position / duration >= 0.9,
  };
}
