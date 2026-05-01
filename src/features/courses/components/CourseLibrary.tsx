import { type FC, useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  RefreshControl,
  StyleSheet,
  View,
} from "react-native";
import { useTheme, staticColors } from "../../../context/themeProvider";
import { ThemedText } from "../../../components/Text";
import { Loading } from "../../../components/Loading";
import { CourseCard } from "./CourseCard";
import { fetchCourseLibrary } from "../api/queries";
import type { CourseEdge, CourseConnection, LibrarySortType } from "../types";

/**
 * Course library with cursor-based Relay pagination.
 *
 * In production, this uses Apollo Client's useQuery + fetchMore.
 * Here we simulate the same pattern with local state.
 *
 * Discussion points:
 * - Why cursor-based pagination over offset?
 * - The onEndReachedThreshold of 0.8 — is that a good value?
 * - No loading skeleton — just a spinner. What would be better?
 * - Sort selector is hardcoded — how would you add it?
 */
export const CourseLibrary: FC<{ onSelectCourse: (id: string) => void }> = ({
  onSelectCourse,
}) => {
  const { theme } = useTheme();
  const [edges, setEdges] = useState<CourseEdge[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [fetchingMore, setFetchingMore] = useState(false);
  const [endCursor, setEndCursor] = useState<string | null>(null);
  const [hasNextPage, setHasNextPage] = useState(true);

  const loadInitial = useCallback(async () => {
    setLoading(true);
    const result = await fetchCourseLibrary();
    setEdges(result.edges);
    setEndCursor(result.pageInfo.endCursor);
    setHasNextPage(result.pageInfo.hasNextPage);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadInitial();
  }, [loadInitial]);

  const handleRefresh = useCallback(async () => {
    setRefreshing(true);
    const result = await fetchCourseLibrary();
    setEdges(result.edges);
    setEndCursor(result.pageInfo.endCursor);
    setHasNextPage(result.pageInfo.hasNextPage);
    setRefreshing(false);
  }, []);

  const handleLoadMore = useCallback(async () => {
    if (!hasNextPage || fetchingMore || !endCursor) return;

    setFetchingMore(true);
    const result = await fetchCourseLibrary(endCursor);
    setEdges((prev) => [...prev, ...result.edges]);
    setEndCursor(result.pageInfo.endCursor);
    setHasNextPage(result.pageInfo.hasNextPage);
    setFetchingMore(false);
  }, [hasNextPage, fetchingMore, endCursor]);

  if (loading && edges.length === 0) {
    return <Loading />;
  }

  return (
    <FlatList
      data={edges}
      keyExtractor={(item) => item.node.id}
      accessibilityRole="list"
      contentContainerStyle={styles.listContent}
      numColumns={2}
      renderItem={({ item }) => (
        <CourseCard
          course={item.node.asset}
          onPress={() => onSelectCourse(item.node.asset.id)}
        />
      )}
      ListEmptyComponent={
        <View style={styles.emptyContainer}>
          <ThemedText style={{ fontSize: 16 }}>
            No courses in your library
          </ThemedText>
          <ThemedText style={{ fontSize: 14, opacity: 0.6, marginTop: 8 }}>
            Browse the Explore tab to find courses
          </ThemedText>
        </View>
      }
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={handleRefresh}
          tintColor={theme.colors.text}
        />
      }
      onEndReached={handleLoadMore}
      onEndReachedThreshold={0.8}
      ListFooterComponent={
        fetchingMore ? (
          <ActivityIndicator
            size="large"
            style={styles.footer}
            color={theme.colors.text}
          />
        ) : null
      }
    />
  );
};

const styles = StyleSheet.create({
  listContent: {
    padding: 8,
    minHeight: "100%",
  },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 64,
  },
  footer: {
    alignSelf: "center",
    marginVertical: 16,
  },
});
