import { type FC } from "react";
import {
  Image,
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { useTheme, staticColors } from "../../../context/themeProvider";
import { ThemedText } from "../../../components/Text";
import { useVideoProgressWithId } from "../../video/state/videoStateHooks";
import type { Lesson } from "../types";

interface LessonCardProps {
  lesson: Lesson;
  isCurrent: boolean;
  onPress: () => void;
}

/**
 * Card for a single lesson/session within a course.
 *
 * Shows progress bar, duration, and current-session indicator.
 * In production, also includes a download button for offline playback.
 */
export const LessonCard: FC<LessonCardProps> = ({
  lesson,
  isCurrent,
  onPress,
}) => {
  const { theme } = useTheme();
  const progress = useVideoProgressWithId(lesson.videoId);

  const formatDuration = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    return `${mins} min`;
  };

  const progressPercent = progress?.progressPercentage ?? 0;

  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.card,
        {
          backgroundColor: theme.colors.card,
          borderLeftColor: isCurrent
            ? staticColors.gold.primary
            : "transparent",
        },
      ]}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityLabel={`${lesson.title}, ${formatDuration(lesson.durationSeconds)}`}
    >
      <Image
        source={{ uri: lesson.thumbnailUrl }}
        style={styles.thumbnail}
        resizeMode="cover"
      />
      <View style={styles.info}>
        <ThemedText numberOfLines={1} style={styles.title}>
          {lesson.title}
        </ThemedText>
        <ThemedText
          numberOfLines={2}
          style={[styles.description, { color: theme.colors.text }]}
        >
          {lesson.description}
        </ThemedText>
        <View style={styles.metaRow}>
          <ThemedText style={[styles.duration, { color: theme.colors.text }]}>
            {formatDuration(lesson.durationSeconds)}
          </ThemedText>
          {progressPercent > 0 && (
            <ThemedText
              style={[styles.progressText, { color: staticColors.gold.primary }]}
            >
              {Math.round(progressPercent)}%
            </ThemedText>
          )}
        </View>

        {/* Progress Bar */}
        {progressPercent > 0 && (
          <View style={styles.progressBarTrack}>
            <View
              style={[
                styles.progressBarFill,
                {
                  width: `${Math.min(progressPercent, 100)}%`,
                  backgroundColor: staticColors.gold.primary,
                },
              ]}
            />
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    borderRadius: 8,
    overflow: "hidden",
    marginBottom: 8,
    borderLeftWidth: 3,
  },
  thumbnail: {
    width: 100,
    height: 75,
    backgroundColor: "#ddd",
  },
  info: {
    flex: 1,
    padding: 8,
    justifyContent: "center",
  },
  title: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: 2,
  },
  description: {
    fontSize: 12,
    opacity: 0.7,
    marginBottom: 4,
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  duration: {
    fontSize: 11,
    opacity: 0.5,
  },
  progressText: {
    fontSize: 11,
    fontWeight: "600",
  },
  progressBarTrack: {
    height: 2,
    backgroundColor: "#333",
    borderRadius: 1,
    marginTop: 4,
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    borderRadius: 1,
  },
});
