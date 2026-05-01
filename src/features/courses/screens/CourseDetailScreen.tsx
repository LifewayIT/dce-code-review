import { type FC, useState } from "react";
import {
  Image,
  ScrollView,
  StyleSheet,
  View,
} from "react-native";
import { useTheme, staticColors } from "../../../context/themeProvider";
import { ThemedText } from "../../../components/Text";
import { Loading } from "../../../components/Loading";
import { LessonCard } from "../components/LessonCard";
import { useCurrentCourse } from "../state/courseStateHooks";

/**
 * Course detail screen showing poster image, metadata, and lesson list.
 *
 * Uses the RxJS-backed useCurrentCourse hook which:
 * 1. Sets the current course ID in the BehaviorSubject
 * 2. Triggers a fetch pipeline
 * 3. Side-effects load lesson videos into the video state store
 *
 * Discussion: What happens if this component unmounts before the fetch completes?
 * Is there a memory leak? How would you fix it?
 */
export const CourseDetailScreen: FC<{ route: any; navigation: any }> = ({
  route,
  navigation,
}) => {
  const { courseId } = route.params;
  const { theme } = useTheme();
  const courseState = useCurrentCourse(courseId);
  const [currentLessonId, setCurrentLessonId] = useState<string | null>(null);

  if (courseState.loading || !courseState.data) {
    return <Loading />;
  }

  if (courseState.error) {
    return (
      <View
        style={[
          styles.centered,
          { backgroundColor: theme.colors.background },
        ]}
      >
        <ThemedText style={{ color: staticColors.red.error }}>
          Failed to load course
        </ThemedText>
      </View>
    );
  }

  const course = courseState.data;

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      {/* Poster Image */}
      <Image
        source={{ uri: course.posterUrl }}
        style={styles.poster}
        resizeMode="cover"
      />

      {/* Course Info */}
      <View style={styles.infoSection}>
        <ThemedText style={styles.title}>{course.title}</ThemedText>
        <ThemedText
          style={[styles.authors, { color: theme.colors.text }]}
        >
          {course.authors.join(", ")}
        </ThemedText>
        <ThemedText
          style={[styles.description, { color: theme.colors.text }]}
        >
          {course.description}
        </ThemedText>
        <View style={styles.metaRow}>
          <ThemedText
            style={[styles.metaTag, { color: staticColors.gold.primary }]}
          >
            {course.category}
          </ThemedText>
          <ThemedText style={[styles.metaTag, { color: theme.colors.text }]}>
            {course.lessons.length} lesson
            {course.lessons.length !== 1 ? "s" : ""}
          </ThemedText>
        </View>
      </View>

      {/* Lesson List */}
      <View style={styles.lessonsSection}>
        <ThemedText style={styles.sectionTitle}>Lessons</ThemedText>
        {course.lessons.map((lesson, index) => (
          <LessonCard
            key={lesson.id}
            lesson={lesson}
            isCurrent={
              currentLessonId
                ? lesson.id === currentLessonId
                : index === 0
            }
            onPress={() => {
              setCurrentLessonId(lesson.id);
              navigation.navigate("VideoPlayer", {
                videoId: lesson.videoId,
                courseId: course.id,
                lessonId: lesson.id,
              });
            }}
          />
        ))}
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  poster: {
    width: "100%",
    height: 200,
    backgroundColor: "#ddd",
  },
  infoSection: {
    padding: 16,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 4,
  },
  authors: {
    fontSize: 14,
    opacity: 0.7,
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
    opacity: 0.8,
    marginBottom: 12,
  },
  metaRow: {
    flexDirection: "row",
    gap: 12,
  },
  metaTag: {
    fontSize: 12,
    fontWeight: "600",
  },
  lessonsSection: {
    padding: 16,
    paddingTop: 0,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 12,
  },
});
