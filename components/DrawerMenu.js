import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { usePathname, useRouter } from "expo-router";
import { useEffect, useRef } from "react";
import {
    Animated,
    Dimensions,
    Pressable,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../context/ThemeContext";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
const DRAWER_WIDTH = SCREEN_WIDTH * 0.75;

export default function DrawerMenu({ isOpen, onClose }) {
    const translateX = useRef(new Animated.Value(-DRAWER_WIDTH)).current;
    const overlayOpacity = useRef(new Animated.Value(0)).current;
    const router = useRouter();
    const pathname = usePathname();
    const insets = useSafeAreaInsets();
    const { theme, themeName } = useTheme();

    // Determine if we should use light or dark drawer based on theme
    const isDark = themeName === "dark" || themeName === "skyblue";

    useEffect(() => {
        Animated.parallel([
            Animated.timing(translateX, {
                toValue: isOpen ? 0 : -DRAWER_WIDTH,
                duration: 250,
                useNativeDriver: true,
            }),
            Animated.timing(overlayOpacity, {
                toValue: isOpen ? 1 : 0,
                duration: 250,
                useNativeDriver: true,
            }),
        ]).start();
    }, [isOpen]);

    const navigateTo = (path) => {
        onClose();
        setTimeout(() => {
            router.push(path);
        }, 100);
    };

    const menuItems = [
        { icon: "scan-outline", label: "Scanner", path: "/" },
        { icon: "time-outline", label: "History", path: "/history" },
        { icon: "heart-outline", label: "Favorites", path: "/favorites" },
    ];

    const secondaryItems = [
        { icon: "settings-outline", label: "Settings", path: "/settings" },
        { icon: "help-circle-outline", label: "Help & Support", path: "/help" },
    ];

    const isActive = (path) => {
        if (path === "/") return pathname === "/" || pathname === "/index";
        if (path === "/history") return pathname.includes("history");
        return pathname === path;
    };

    if (!isOpen) return null;

    // Colors based on theme
    const drawerBg = isDark ? theme.colors.surface : "#FFFFFF";
    const textColor = isDark ? theme.colors.text : "#1F2937";
    const mutedColor = isDark ? theme.colors.textMuted : "#6B7280";
    const iconBg = isDark ? theme.colors.surfaceLight : "#F5F5F5";
    const activeBg = isDark ? theme.colors.primary + "20" : "#EBF5FF";
    const dividerColor = isDark ? theme.colors.border : "#E5E7EB";

    return (
        <View style={{ position: "absolute", top: 0, left: 0, right: 0, bottom: 0, zIndex: 50 }}>
            {/* Overlay */}
            <Animated.View
                style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: "rgba(0, 0, 0, 0.5)",
                    opacity: overlayOpacity,
                }}
            >
                <Pressable style={{ flex: 1 }} onPress={onClose} />
            </Animated.View>

            {/* Drawer */}
            <Animated.View
                style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    bottom: 0,
                    width: DRAWER_WIDTH,
                    backgroundColor: drawerBg,
                    transform: [{ translateX }],
                    shadowColor: "#000",
                    shadowOffset: { width: 2, height: 0 },
                    shadowOpacity: 0.25,
                    shadowRadius: 10,
                    elevation: 10,
                }}
            >
                {/* Header with gradient */}
                <LinearGradient
                    colors={["#64b5f6", "#8B5CF6"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={{ paddingTop: insets.top + 20, paddingBottom: 24, paddingHorizontal: 20 }}
                >
                    <View className="flex-row items-center">
                        <View
                            style={{ backgroundColor: "rgba(255,255,255,0.2)" }}
                            className="w-12 h-12 rounded-xl items-center justify-center"
                        >
                            <Ionicons name="qr-code" size={28} color="#ffffff" />
                        </View>
                        <View className="ml-3">
                            <Text className="text-white text-xl font-bold">QR Scanner</Text>
                            <Text className="text-white/80 text-sm">Scan anything</Text>
                        </View>
                    </View>
                </LinearGradient>

                {/* Menu Items */}
                <View className="flex-1 px-3 pt-4">
                    {menuItems.map((item) => (
                        <TouchableOpacity
                            key={item.path}
                            onPress={() => navigateTo(item.path)}
                            style={{
                                backgroundColor: isActive(item.path) ? activeBg : "transparent",
                                borderRadius: 12,
                            }}
                            className="flex-row items-center px-4 py-3.5 mb-1"
                        >
                            <View
                                style={{ backgroundColor: iconBg }}
                                className="w-10 h-10 rounded-xl items-center justify-center"
                            >
                                <Ionicons
                                    name={item.icon}
                                    size={22}
                                    color={isActive(item.path) ? theme.colors.primary : mutedColor}
                                />
                            </View>
                            <Text
                                style={{ color: isActive(item.path) ? theme.colors.primary : textColor }}
                                className="text-base font-medium ml-4"
                            >
                                {item.label}
                            </Text>
                        </TouchableOpacity>
                    ))}

                    {/* Divider */}
                    <View style={{ height: 1, backgroundColor: dividerColor, marginVertical: 16 }} />

                    {secondaryItems.map((item) => (
                        <TouchableOpacity
                            key={item.path}
                            onPress={() => navigateTo(item.path)}
                            style={{
                                backgroundColor: isActive(item.path) ? activeBg : "transparent",
                                borderRadius: 12,
                            }}
                            className="flex-row items-center px-4 py-3.5 mb-1"
                        >
                            <View
                                style={{ backgroundColor: iconBg }}
                                className="w-10 h-10 rounded-xl items-center justify-center"
                            >
                                <Ionicons
                                    name={item.icon}
                                    size={22}
                                    color={isActive(item.path) ? theme.colors.primary : mutedColor}
                                />
                            </View>
                            <Text
                                style={{ color: isActive(item.path) ? theme.colors.primary : textColor }}
                                className="text-base font-medium ml-4"
                            >
                                {item.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Footer */}
                <View
                    style={{ borderTopWidth: 1, borderTopColor: dividerColor, paddingBottom: insets.bottom + 10 }}
                    className="px-5 py-3 flex-row items-center justify-between"
                >
                    <Text style={{ color: mutedColor }} className="text-sm">
                        Version 1.0.0
                    </Text>
                    <TouchableOpacity>
                        <Ionicons name="information-circle-outline" size={20} color={mutedColor} />
                    </TouchableOpacity>
                </View>
            </Animated.View>
        </View>
    );
}
