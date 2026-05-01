import type { Theme as ReactNavigationTheme } from "@react-navigation/native";
import {
  type FC,
  type PropsWithChildren,
  createContext,
  useContext,
  useMemo,
} from "react";
import { useColorScheme } from "react-native";

const DEFAULT_THEME = "light" as const;
export const colorschemes = ["light", "dark"] as const;
const themePreferenceOptions = ["device", ...colorschemes] as const;

type Colorscheme = (typeof colorschemes)[number];
export type ThemePreferenceOption = (typeof themePreferenceOptions)[number];

export const staticColors = {
  gold: { primary: "#C8963E" },
  black: { primary: "#1A1A1A" },
  white: { primary: "#FFFFFF" },
  gray: {
    light: "#F5F5F5",
    secondaryLight: "#E0E0E0",
    dark: "#333333",
    secondaryDark: "#2A2A2A",
  },
  red: { error: "#D32F2F" },
} as const;

const dark: ReactNavigationTheme = {
  dark: true,
  colors: {
    primary: staticColors.gold.primary,
    background: staticColors.black.primary,
    card: staticColors.gray.secondaryDark,
    text: staticColors.gray.light,
    border: staticColors.gray.dark,
    notification: staticColors.red.error,
  },
  fonts: {
    regular: { fontFamily: "System", fontWeight: "400" },
    medium: { fontFamily: "System", fontWeight: "500" },
    bold: { fontFamily: "System", fontWeight: "700" },
    heavy: { fontFamily: "System", fontWeight: "900" },
  },
};

const light: ReactNavigationTheme = {
  dark: false,
  colors: {
    primary: staticColors.gold.primary,
    background: staticColors.gray.light,
    card: staticColors.white.primary,
    text: staticColors.gray.dark,
    border: staticColors.gray.secondaryLight,
    notification: staticColors.red.error,
  },
  fonts: {
    regular: { fontFamily: "System", fontWeight: "400" },
    medium: { fontFamily: "System", fontWeight: "500" },
    bold: { fontFamily: "System", fontWeight: "700" },
    heavy: { fontFamily: "System", fontWeight: "900" },
  },
};

const themes = { light, dark } as const;

export interface ThemeStatus {
  name: ThemePreferenceOption;
  active: boolean;
}

interface ThemeContextValue {
  theme: ReactNavigationTheme;
  themeStatuses: ThemeStatus[];
  scheme: Colorscheme;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeContextProvider");
  }
  return context;
};

export const ThemeContextProvider: FC<PropsWithChildren> = ({ children }) => {
  const colorSchemeName = useColorScheme();
  // In production, this would come from a user preference store
  const preference: ThemePreferenceOption = "device";
  const scheme: Colorscheme =
    preference === "device" ? colorSchemeName ?? DEFAULT_THEME : preference;

  const themeStatuses = useMemo<ThemeStatus[]>(
    () =>
      (["light", "dark"] as const).map((key) => ({
        name: key,
        active: key === scheme,
      })),
    [scheme]
  );

  return (
    <ThemeContext.Provider
      value={{ theme: themes[scheme], themeStatuses, scheme }}
    >
      {children}
    </ThemeContext.Provider>
  );
};
