import { type FC } from "react";
import {
  Image,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { useTheme, staticColors } from "../../../context/themeProvider";
import { ThemedText } from "../../../components/Text";
import type { Course } from "../types";

interface CourseCardProps {
  course: Course;
  onPress: () => void;
}

export const CourseCard: FC<CourseCardProps> = ({ course, onPress }) => {
  const { theme } = useTheme();

  return (
    <TouchableOpacity
      onPress={onPress}
      style={[styles.card, { backgroundColor: theme.colors.card }]}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityLabel={`${course.title} by ${course.authors.join(", ")}`}
    >
      <Image
        source={{ uri: course.thumbnailUrl }}
        style={styles.thumbnail}
        resizeMode="cover"
      />
      <View style={styles.info}>
        <ThemedText numberOfLines={2} style={styles.title}>
          {course.title}
        </ThemedText>
        <ThemedText numberOfLines={1} style={[styles.authors, { color: theme.colors.text }]}>
          {course.authors.join(", ")}
        </ThemedText>
        <ThemedText
          style={[styles.lessonCount, { color: staticColors.gold.primary }]}
        >
          {course.lessons.length} lesson{course.lessons.length !== 1 ? "s" : ""}
        </ThemedText>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flex: 1,
    margin: 4,
    borderRadius: 8,
    overflow: "hidden",
    maxWidth: "50%",
  },
  thumbnail: {
    width: "100%",
    aspectRatio: 3 / 2,
    backgroundColor: "#ddd",
  },
  info: {
    padding: 8,
  },
  title: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 2,
  },
  authors: {
    fontSize: 12,
    opacity: 0.7,
    marginBottom: 4,
  },
  lessonCount: {
    fontSize: 11,
    fontWeight: "600",
  },
});
