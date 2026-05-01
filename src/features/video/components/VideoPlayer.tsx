import { type FC, useEffect, useRef, useState } from "react";
import {
  View,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTheme, staticColors } from "../../../context/themeProvider";
import { ThemedText } from "../../../components/Text";
import { setCurrentVideoId } from "../state/videoState";
import { setVideoPlayhead } from "../state/videoProgressState";
import { useActiveVideoProgress } from "../state/videoStateHooks";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

/**
 * Simplified video player screen.
 *
 * In production, this would use a native video player SDK with:
 * - DRM content protection
 * - Closed captions / subtitle tracks
 * - Casting integration (AirPlay, Chromecast)
 * - Picture-in-picture
 * - Offline playback from downloaded segments
 *
 * This mock demonstrates the state management plumbing.
 */
export const VideoPlayerScreen: FC<{ route: any; navigation: any }> = ({
  route,
  navigation,
}) => {
  const { videoId, courseId, lessonId } = route.params;
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const progress = useActiveVideoProgress();
  const [isPlaying, setIsPlaying] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Set the current video when screen mounts
  useEffect(() => {
    setCurrentVideoId(videoId);
    return () => {
      setCurrentVideoId(undefined);
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [videoId]);

  // Simulate playback by incrementing playhead every second
  useEffect(() => {
    if (isPlaying) {
      intervalRef.current = setInterval(() => {
        const currentPlayhead = progress?.playheadSeconds ?? 0;
        setVideoPlayhead({
          videoId,
          playheadSeconds: currentPlayhead + 1,
        });
      }, 1000);
    } else if (intervalRef.current) {
      clearInterval(intervalRef.current);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isPlaying, videoId, progress?.playheadSeconds]);

  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const progressPercent = progress?.progressPercentage ?? 0;
  const playhead = progress?.playheadSeconds ?? 0;
  const duration = progress?.durationSeconds ?? 0;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: "#000",
          paddingTop: insets.top,
        },
      ]}
    >
      {/* Video Area */}
      <View style={styles.videoArea}>
        <View style={styles.videoPlaceholder}>
          <Ionicons name="videocam-outline" size={48} color="#555" />
          <ThemedText style={styles.placeholderText}>
            Video Player
          </ThemedText>
          <ThemedText style={styles.placeholderSubtext}>
            {videoId}
          </ThemedText>
        </View>
      </View>

      {/* Progress Bar */}
      <View style={styles.progressBarContainer}>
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
        <View style={styles.timeRow}>
          <ThemedText style={styles.timeText}>
            {formatTime(playhead)}
          </ThemedText>
          <ThemedText style={styles.timeText}>
            {formatTime(duration)}
          </ThemedText>
        </View>
      </View>

      {/* Controls */}
      <View style={styles.controls}>
        <TouchableOpacity
          onPress={() => {
            const newPlayhead = Math.max(0, playhead - 15);
            setVideoPlayhead({ videoId, playheadSeconds: newPlayhead });
          }}
          style={styles.controlButton}
        >
          <Ionicons name="play-back" size={28} color="#fff" />
          <ThemedText style={styles.controlLabel}>-15s</ThemedText>
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => setIsPlaying(!isPlaying)}
          style={styles.playButton}
        >
          <Ionicons
            name={isPlaying ? "pause" : "play"}
            size={36}
            color="#fff"
          />
        </TouchableOpacity>

        <TouchableOpacity
          onPress={() => {
            const newPlayhead = Math.min(duration, playhead + 15);
            setVideoPlayhead({ videoId, playheadSeconds: newPlayhead });
          }}
          style={styles.controlButton}
        >
          <Ionicons name="play-forward" size={28} color="#fff" />
          <ThemedText style={styles.controlLabel}>+15s</ThemedText>
        </TouchableOpacity>
      </View>

      {/* Close Button */}
      <TouchableOpacity
        onPress={() => navigation.goBack()}
        style={[styles.closeButton, { top: insets.top + 8 }]}
      >
        <Ionicons name="close" size={28} color="#fff" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  videoArea: {
    width: SCREEN_WIDTH,
    height: SCREEN_WIDTH * 0.5625, // 16:9
    backgroundColor: "#111",
    justifyContent: "center",
    alignItems: "center",
  },
  videoPlaceholder: {
    alignItems: "center",
  },
  placeholderText: {
    color: "#555",
    fontSize: 16,
    marginTop: 8,
  },
  placeholderSubtext: {
    color: "#444",
    fontSize: 12,
    marginTop: 4,
  },
  progressBarContainer: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  progressBarTrack: {
    height: 4,
    backgroundColor: "#333",
    borderRadius: 2,
    overflow: "hidden",
  },
  progressBarFill: {
    height: "100%",
    borderRadius: 2,
  },
  timeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 4,
  },
  timeText: {
    color: "#888",
    fontSize: 12,
  },
  controls: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 32,
    paddingVertical: 24,
  },
  controlButton: {
    alignItems: "center",
  },
  controlLabel: {
    color: "#888",
    fontSize: 11,
    marginTop: 2,
  },
  playButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: "rgba(255,255,255,0.15)",
    justifyContent: "center",
    alignItems: "center",
  },
  closeButton: {
    position: "absolute",
    left: 16,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "center",
    alignItems: "center",
  },
});
