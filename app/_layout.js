import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { ActivityIndicator, View } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { ThemeProvider, useTheme } from "../context/ThemeContext";
import "../global.css";

function RootLayoutContent() {
    const { theme, isLoading } = useTheme();

    if (isLoading) {
        return (
            <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#0c4a6e" }}>
                <ActivityIndicator size="large" color="#38bdf8" />
            </View>
        );
    }

    return (
        <>
            <Stack
                screenOptions={{
                    headerShown: false,
                    contentStyle: { backgroundColor: theme.colors.background },
                }}
            >
                <Stack.Screen name="(tabs)" />
                <Stack.Screen
                    name="result"
                    options={{
                        presentation: "modal",
                        headerShown: true,
                        headerTitle: "Scan Result",
                        headerStyle: {
                            backgroundColor: theme.colors.surface,
                        },
                        headerTintColor: theme.colors.text,
                    }}
                />
                <Stack.Screen
                    name="history-detail"
                    options={{
                        presentation: "modal",
                        headerShown: true,
                        headerTitle: "Scan Details",
                        headerStyle: {
                            backgroundColor: theme.colors.surface,
                        },
                        headerTintColor: theme.colors.text,
                    }}
                />
                <Stack.Screen
                    name="settings"
                    options={{
                        presentation: "card",
                        headerShown: true,
                        headerTitle: "Settings",
                        headerStyle: {
                            backgroundColor: theme.colors.surface,
                        },
                        headerTintColor: theme.colors.text,
                    }}
                />
                <Stack.Screen
                    name="favorites"
                    options={{
                        presentation: "card",
                        headerShown: true,
                        headerTitle: "Favorites",
                        headerStyle: {
                            backgroundColor: theme.colors.surface,
                        },
                        headerTintColor: theme.colors.text,
                    }}
                />
                <Stack.Screen
                    name="help"
                    options={{
                        presentation: "card",
                        headerShown: true,
                        headerTitle: "Help & Support",
                        headerStyle: {
                            backgroundColor: theme.colors.surface,
                        },
                        headerTintColor: theme.colors.text,
                    }}
                />
            </Stack>
            <StatusBar style={theme.name === 'Light' ? 'dark' : 'light'} />
        </>
    );
}

export default function RootLayout() {
    return (
        <GestureHandlerRootView style={{ flex: 1 }}>
            <ThemeProvider>
                <RootLayoutContent />
            </ThemeProvider>
        </GestureHandlerRootView>
    );
}
