import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, useContext, useEffect, useState } from "react";

const THEME_KEY = "@qr_scanner_theme";
const SETTINGS_KEY = "@qr_scanner_settings";

// Color palette from design
const colors = {
    blue: {
        primary: "#42a5f5",
        secondary: "#64b5f6",
        light: "#90caf9",
    },
    lightMode: {
        white: "#FFFFFF",
        lightGray: "#F5F5F5",
        charcoal: "#1F2937",
    },
    darkMode: {
        deepCharcoal: "#111827",
        charcoal: "#1F2937",
        offWhite: "#F9FAFB",
    },
};

// Theme definitions matching the design images
export const themes = {
    dark: {
        name: "Dark",
        icon: "moon",
        iconBg: "#1F2937",
        colors: {
            primary: colors.blue.primary,
            primaryLight: colors.blue.secondary,
            primaryLighter: colors.blue.light,
            accent: "#8B5CF6",
            background: colors.darkMode.deepCharcoal,
            surface: colors.darkMode.charcoal,
            surfaceLight: "#374151",
            text: colors.darkMode.offWhite,
            textSecondary: "#9CA3AF",
            textMuted: "#6B7280",
            border: "#374151",
            success: "#10B981",
            error: "#EF4444",
            warning: "#F59E0B",
            overlay: "rgba(0, 0, 0, 0.6)",
            clearAll: "#EF4444",
            urlBadge: "#10B981",
            tabBar: colors.darkMode.deepCharcoal,
            tabBarBorder: "#1F2937",
        },
    },
    light: {
        name: "Light",
        icon: "sunny",
        iconBg: "#F5F5F5",
        colors: {
            primary: colors.blue.primary,
            primaryLight: colors.blue.secondary,
            primaryLighter: colors.blue.light,
            accent: "#8B5CF6",
            background: colors.lightMode.white,
            surface: colors.lightMode.lightGray,
            surfaceLight: "#E5E7EB",
            text: colors.lightMode.charcoal,
            textSecondary: "#4B5563",
            textMuted: "#6B7280",
            border: "#E5E7EB",
            success: "#10B981",
            error: "#EF4444",
            warning: "#F59E0B",
            overlay: "rgba(0, 0, 0, 0.4)",
            clearAll: "#EF4444",
            urlBadge: "#10B981",
            tabBar: colors.lightMode.white,
            tabBarBorder: "#E5E7EB",
        },
    },
    skyblue: {
        name: "Sky Blue",
        icon: "water",
        iconBg: colors.blue.primary,
        colors: {
            primary: colors.blue.primary,
            primaryLight: colors.blue.secondary,
            primaryLighter: colors.blue.light,
            accent: "#8B5CF6",
            background: colors.darkMode.deepCharcoal,
            surface: colors.darkMode.charcoal,
            surfaceLight: "#374151",
            text: colors.darkMode.offWhite,
            textSecondary: "#9CA3AF",
            textMuted: "#6B7280",
            border: "#374151",
            success: "#10B981",
            error: "#EF4444",
            warning: "#F59E0B",
            overlay: "rgba(0, 0, 0, 0.6)",
            clearAll: "#EF4444",
            urlBadge: "#10B981",
            tabBar: colors.darkMode.deepCharcoal,
            tabBarBorder: "#1F2937",
        },
    },
};

// Default settings
const defaultSettings = {
    vibrateOnScan: true,
    beepOnScan: false,
};

const ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
    const [themeName, setThemeName] = useState("dark");
    const [settings, setSettings] = useState(defaultSettings);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        loadSettings();
    }, []);

    const loadSettings = async () => {
        try {
            const [savedTheme, savedSettings] = await Promise.all([
                AsyncStorage.getItem(THEME_KEY),
                AsyncStorage.getItem(SETTINGS_KEY),
            ]);

            if (savedTheme && themes[savedTheme]) {
                setThemeName(savedTheme);
            }
            if (savedSettings) {
                setSettings({ ...defaultSettings, ...JSON.parse(savedSettings) });
            }
        } catch (error) {
            console.error("Error loading settings:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const setTheme = async (name) => {
        if (themes[name]) {
            setThemeName(name);
            try {
                await AsyncStorage.setItem(THEME_KEY, name);
            } catch (error) {
                console.error("Error saving theme:", error);
            }
        }
    };

    const updateSettings = async (newSettings) => {
        const updatedSettings = { ...settings, ...newSettings };
        setSettings(updatedSettings);
        try {
            await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(updatedSettings));
        } catch (error) {
            console.error("Error saving settings:", error);
        }
    };

    const theme = themes[themeName];

    return (
        <ThemeContext.Provider
            value={{
                theme,
                themeName,
                setTheme,
                themes,
                settings,
                updateSettings,
                isLoading,
            }}
        >
            {children}
        </ThemeContext.Provider>
    );
}

export function useTheme() {
    const context = useContext(ThemeContext);
    if (!context) {
        throw new Error("useTheme must be used within a ThemeProvider");
    }
    return context;
}
