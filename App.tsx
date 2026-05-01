import { NavigationContainer } from "@react-navigation/native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { ThemeContextProvider, useTheme } from "./src/context/themeProvider";
import { AuthProvider } from "./src/features/auth/authContext";
import { Navigation } from "./src/features/navigation/navigation";

function AppContent() {
  const { theme } = useTheme();
  return (
    <NavigationContainer theme={theme}>
      <Navigation />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeContextProvider>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </ThemeContextProvider>
    </SafeAreaProvider>
  );
}
