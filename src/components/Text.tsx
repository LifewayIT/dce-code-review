import { type FC, type PropsWithChildren } from "react";
import { Text, type TextProps } from "react-native";
import { useTheme } from "../context/themeProvider";

export const ThemedText: FC<PropsWithChildren<TextProps>> = ({
  style,
  children,
  ...props
}) => {
  const { theme } = useTheme();
  return (
    <Text style={[{ color: theme.colors.text }, style]} {...props}>
      {children}
    </Text>
  );
};
