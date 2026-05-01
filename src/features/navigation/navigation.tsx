import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { type FC, useCallback } from "react";
import {
  StyleSheet,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useTheme, staticColors } from "../../context/themeProvider";
import { useAuth } from "../auth/authContext";
import { CourseLibraryScreen } from "../courses/screens/CourseLibraryScreen";
import { CourseDetailScreen } from "../courses/screens/CourseDetailScreen";
import { VideoPlayerScreen } from "../video/components/VideoPlayer";
import { ThemedText } from "../../components/Text";
import type {
  RootStackParamList,
  TabParamList,
  LibraryStackParamList,
  AccountStackParamList,
} from "./types";

const RootStack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();
const LibraryStack = createNativeStackNavigator<LibraryStackParamList>();
const AccountStack = createNativeStackNavigator<AccountStackParamList>();

// --- Custom Tab Bar ---
// Mirrors the production pattern of a fully custom tab bar with animations,
// feature-flag filtering, and footer-aware insets.

function CustomTabBar({ state, descriptors, navigation }: any) {
  const insets = useSafeAreaInsets();
  const { theme } = useTheme();

  const iconMap: Record<string, string> = {
    Library: "library-outline",
    Explore: "compass-outline",
    Account: "person-outline",
  };

  return (
    <View
      style={[
        styles.tabBar,
        {
          backgroundColor: theme.colors.card,
          paddingBottom: insets.bottom,
          borderTopColor: theme.colors.border,
        },
      ]}
    >
      {state.routes.map((route: any, index: number) => {
        const isFocused = state.index === index;

        const onPress = () => {
          const event = navigation.emit({
            type: "tabPress",
            target: route.key,
            canPreventDefault: true,
          });
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name);
          }
        };

        return (
          <TouchableOpacity
            key={route.key}
            accessibilityRole="tab"
            accessibilityLabel={route.name}
            accessibilityState={isFocused ? { selected: true } : {}}
            onPress={onPress}
            style={styles.tabButton}
          >
            <Ionicons
              name={iconMap[route.name] as any}
              size={24}
              color={
                isFocused ? staticColors.gold.primary : theme.colors.text
              }
            />
            <ThemedText
              style={[
                styles.tabLabel,
                {
                  color: isFocused
                    ? staticColors.gold.primary
                    : theme.colors.text,
                  fontWeight: isFocused ? "600" : "400",
                },
              ]}
            >
              {route.name}
            </ThemedText>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

// --- Stack Navigators ---

function LibraryStackNavigation() {
  const { theme } = useTheme();
  return (
    <LibraryStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: theme.colors.card },
        headerTintColor: theme.colors.text,
      }}
    >
      <LibraryStack.Screen
        name="LibraryHome"
        component={CourseLibraryScreen}
        options={{ title: "My Library" }}
      />
      <LibraryStack.Screen
        name="CourseDetail"
        component={CourseDetailScreen}
        options={{ title: "Course" }}
      />
      <LibraryStack.Screen
        name="VideoPlayer"
        component={VideoPlayerScreen}
        options={{ headerShown: false }}
      />
    </LibraryStack.Navigator>
  );
}

function ExploreScreen() {
  const { theme } = useTheme();
  return (
    <View
      style={[styles.centered, { backgroundColor: theme.colors.background }]}
    >
      <ThemedText style={{ fontSize: 18 }}>Explore</ThemedText>
      <ThemedText style={{ fontSize: 14, marginTop: 8, opacity: 0.6 }}>
        Browse new courses and trending content
      </ThemedText>
    </View>
  );
}

function AccountScreen() {
  const { theme } = useTheme();
  const { signOut } = useAuth();
  return (
    <View
      style={[styles.centered, { backgroundColor: theme.colors.background }]}
    >
      <ThemedText style={{ fontSize: 18, marginBottom: 16 }}>
        Account
      </ThemedText>
      <TouchableOpacity
        onPress={signOut}
        style={[styles.signOutButton, { borderColor: theme.colors.border }]}
      >
        <ThemedText>Sign Out</ThemedText>
      </TouchableOpacity>
    </View>
  );
}

// --- Tab Navigator ---

function TabNavigation() {
  return (
    <Tab.Navigator
      initialRouteName="Library"
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="Library" component={LibraryStackNavigation} />
      <Tab.Screen name="Explore" component={ExploreScreen} />
      <Tab.Screen name="Account" component={AccountScreen} />
    </Tab.Navigator>
  );
}

// --- Sign In Screen ---

function SignInScreen() {
  const { signIn } = useAuth();
  const { theme } = useTheme();
  return (
    <View
      style={[styles.centered, { backgroundColor: theme.colors.background }]}
    >
      <ThemedText style={{ fontSize: 24, fontWeight: "700", marginBottom: 24 }}>
        StreamLearn
      </ThemedText>
      <TouchableOpacity
        onPress={() => signIn("demo@example.com", "password")}
        style={[
          styles.signInButton,
          { backgroundColor: staticColors.gold.primary },
        ]}
      >
        <ThemedText style={{ color: "#fff", fontWeight: "600" }}>
          Sign In
        </ThemedText>
      </TouchableOpacity>
    </View>
  );
}

// --- Root Navigator ---

export const Navigation: FC = () => {
  const { isAuthenticated } = useAuth();

  return (
    <RootStack.Navigator screenOptions={{ headerShown: false }}>
      {isAuthenticated ? (
        <RootStack.Screen name="Authenticated" component={TabNavigation} />
      ) : (
        <RootStack.Screen name="SignIn" component={SignInScreen} />
      )}
    </RootStack.Navigator>
  );
};

const styles = StyleSheet.create({
  tabBar: {
    flexDirection: "row",
    borderTopWidth: StyleSheet.hairlineWidth,
    paddingTop: 8,
  },
  tabButton: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 4,
  },
  tabLabel: {
    fontSize: 11,
    marginTop: 2,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  signOutButton: {
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
  },
  signInButton: {
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 8,
  },
});
