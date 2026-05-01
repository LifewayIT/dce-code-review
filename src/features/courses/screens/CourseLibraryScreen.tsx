import { type FC } from "react";
import { View, StyleSheet } from "react-native";
import { useTheme } from "../../../context/themeProvider";
import { CourseLibrary } from "../components/CourseLibrary";

export const CourseLibraryScreen: FC<{ navigation: any }> = ({ navigation }) => {
  const { theme } = useTheme();

  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <CourseLibrary
        onSelectCourse={(courseId) =>
          navigation.navigate("CourseDetail", { courseId })
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
