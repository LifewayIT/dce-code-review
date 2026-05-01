import { type FC } from "react";
import { ActivityIndicator, StyleSheet, View } from "react-native";
import { useTheme } from "../context/themeProvider";

export const Loading: FC = () => {
  const { theme } = useTheme();
  return (
    <View
      style={[styles.container, { backgroundColor: theme.colors.background }]}
    >
      <ActivityIndicator size="large" color={theme.colors.text} />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
