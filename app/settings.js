import { Ionicons } from "@expo/vector-icons";
import { ScrollView, Switch, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../context/ThemeContext";

export default function SettingsScreen() {
    const { theme, themeName, setTheme, settings, updateSettings } = useTheme();
    const insets = useSafeAreaInsets();

    const themeOptions = [
        { key: "skyblue", name: "Sky Blue", icon: "water", iconBg: "#42a5f5" },
        { key: "dark", name: "Dark", icon: "moon", iconBg: "#1F2937" },
        { key: "light", name: "Light", icon: "sunny", iconBg: "#F5F5F5" },
    ];

    const renderRadioButton = (isSelected) => (
        <View
            style={{
                width: 24,
                height: 24,
                borderRadius: 12,
                borderWidth: 2,
                borderColor: isSelected ? theme.colors.primary : theme.colors.textMuted,
                alignItems: "center",
                justifyContent: "center",
            }}
        >
            {isSelected && (
                <View
                    style={{
                        width: 12,
                        height: 12,
                        borderRadius: 6,
                        backgroundColor: theme.colors.primary,
                    }}
                />
            )}
        </View>
    );

    return (
        <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
            <ScrollView
                className="flex-1"
                contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
            >
                {/* APPEARANCE Section */}
                <View className="px-5 pt-6">
                    <Text
                        style={{ color: theme.colors.textMuted }}
                        className="text-xs uppercase tracking-widest mb-4 font-semibold"
                    >
                        APPEARANCE
                    </Text>

                    <View
                        style={{ backgroundColor: theme.colors.surface }}
                        className="rounded-2xl overflow-hidden"
                    >
                        {themeOptions.map((option, index) => (
                            <TouchableOpacity
                                key={option.key}
                                onPress={() => setTheme(option.key)}
                                className="flex-row items-center justify-between px-4 py-4"
                                style={{
                                    borderBottomWidth: index < themeOptions.length - 1 ? 1 : 0,
                                    borderBottomColor: theme.colors.border,
                                }}
                            >
                                <View className="flex-row items-center">
                                    <View
                                        style={{
                                            width: 44,
                                            height: 44,
                                            borderRadius: 22,
                                            backgroundColor: option.iconBg,
                                            alignItems: "center",
                                            justifyContent: "center",
                                            borderWidth: option.key === "light" ? 1 : 0,
                                            borderColor: "#E5E7EB",
                                        }}
                                    >
                                        <Ionicons
                                            name={option.icon}
                                            size={22}
                                            color={option.key === "light" ? "#1F2937" : "#ffffff"}
                                        />
                                    </View>
                                    <Text
                                        style={{ color: theme.colors.text }}
                                        className="text-base font-medium ml-4"
                                    >
                                        {option.name}
                                    </Text>
                                </View>

                                {renderRadioButton(themeName === option.key)}
                            </TouchableOpacity>
                        ))}
                    </View>
                </View>

                {/* GENERAL Section */}
                <View className="px-5 pt-8">
                    <Text
                        style={{ color: theme.colors.textMuted }}
                        className="text-xs uppercase tracking-widest mb-4 font-semibold"
                    >
                        GENERAL
                    </Text>

                    <View
                        style={{ backgroundColor: theme.colors.surface }}
                        className="rounded-2xl overflow-hidden"
                    >
                        {/* Vibrate on Scan */}
                        <View
                            className="flex-row items-center justify-between px-4 py-4"
                            style={{ borderBottomWidth: 1, borderBottomColor: theme.colors.border }}
                        >
                            <View className="flex-row items-center">
                                <View
                                    style={{
                                        width: 44,
                                        height: 44,
                                        borderRadius: 22,
                                        backgroundColor: "#F97316",
                                        alignItems: "center",
                                        justifyContent: "center",
                                    }}
                                >
                                    <Ionicons name="phone-portrait-outline" size={22} color="#ffffff" />
                                </View>
                                <Text
                                    style={{ color: theme.colors.text }}
                                    className="text-base font-medium ml-4"
                                >
                                    Vibrate on Scan
                                </Text>
                            </View>

                            <Switch
                                value={settings.vibrateOnScan}
                                onValueChange={(value) => updateSettings({ vibrateOnScan: value })}
                                trackColor={{ false: theme.colors.surfaceLight, true: theme.colors.primary }}
                                thumbColor="#ffffff"
                            />
                        </View>

                        {/* Beep on Scan */}
                        <View className="flex-row items-center justify-between px-4 py-4">
                            <View className="flex-row items-center">
                                <View
                                    style={{
                                        width: 44,
                                        height: 44,
                                        borderRadius: 22,
                                        backgroundColor: "#8B5CF6",
                                        alignItems: "center",
                                        justifyContent: "center",
                                    }}
                                >
                                    <Ionicons name="volume-high" size={22} color="#ffffff" />
                                </View>
                                <Text
                                    style={{ color: theme.colors.text }}
                                    className="text-base font-medium ml-4"
                                >
                                    Beep on Scan
                                </Text>
                            </View>

                            <Switch
                                value={settings.beepOnScan}
                                onValueChange={(value) => updateSettings({ beepOnScan: value })}
                                trackColor={{ false: theme.colors.surfaceLight, true: theme.colors.primary }}
                                thumbColor="#ffffff"
                            />
                        </View>
                    </View>
                </View>

                {/* ABOUT Section */}
                <View className="px-5 pt-8">
                    <Text
                        style={{ color: theme.colors.textMuted }}
                        className="text-xs uppercase tracking-widest mb-4 font-semibold"
                    >
                        ABOUT
                    </Text>

                    <View
                        style={{ backgroundColor: theme.colors.surface }}
                        className="rounded-2xl px-4 py-4"
                    >
                        <View className="flex-row items-center justify-between">
                            <Text style={{ color: theme.colors.text }} className="text-base">
                                Version
                            </Text>
                            <Text style={{ color: theme.colors.textMuted }} className="text-base">
                                1.0.0
                            </Text>
                        </View>
                    </View>
                </View>
            </ScrollView>
        </View>
    );
}
