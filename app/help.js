import { Ionicons } from "@expo/vector-icons";
import { Linking, ScrollView, Text, TouchableOpacity, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../context/ThemeContext";

export default function HelpScreen() {
    const { theme } = useTheme();
    const insets = useSafeAreaInsets();

    const helpItems = [
        {
            icon: "scan-outline",
            title: "How to Scan",
            description: "Point your camera at a QR code or barcode. The app will automatically detect and scan it.",
        },
        {
            icon: "images-outline",
            title: "Scan from Gallery",
            description: "Tap the gallery icon to scan a QR code or barcode from an image saved on your device.",
        },
        {
            icon: "flash-outline",
            title: "Flash/Torch",
            description: "Use the flash button to turn on your device's flashlight for scanning in low light.",
        },
        {
            icon: "heart-outline",
            title: "Favorites",
            description: "Save important scans to your favorites for quick access later.",
        },
        {
            icon: "download-outline",
            title: "Save QR Code",
            description: "Save scanned QR codes as images to your gallery for sharing.",
        },
    ];

    const handleContact = () => {
        Linking.openURL("mailto:support@qrscanner.app");
    };

    return (
        <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
            <ScrollView
                className="flex-1"
                contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
            >
                {/* FAQ Section */}
                <View className="px-5 pt-6">
                    <Text
                        style={{ color: theme.colors.textMuted }}
                        className="text-xs uppercase tracking-widest mb-4 font-semibold"
                    >
                        HOW TO USE
                    </Text>

                    <View
                        style={{ backgroundColor: theme.colors.surface }}
                        className="rounded-2xl overflow-hidden"
                    >
                        {helpItems.map((item, index) => (
                            <View
                                key={item.title}
                                className="px-4 py-4"
                                style={{
                                    borderBottomWidth: index < helpItems.length - 1 ? 1 : 0,
                                    borderBottomColor: theme.colors.border,
                                }}
                            >
                                <View className="flex-row items-center mb-2">
                                    <View
                                        style={{ backgroundColor: theme.colors.primary + "20" }}
                                        className="w-10 h-10 rounded-xl items-center justify-center"
                                    >
                                        <Ionicons name={item.icon} size={20} color={theme.colors.primary} />
                                    </View>
                                    <Text
                                        style={{ color: theme.colors.text }}
                                        className="text-base font-semibold ml-3"
                                    >
                                        {item.title}
                                    </Text>
                                </View>
                                <Text
                                    style={{ color: theme.colors.textSecondary }}
                                    className="text-sm leading-5 ml-13"
                                >
                                    {item.description}
                                </Text>
                            </View>
                        ))}
                    </View>
                </View>

                {/* Contact Section */}
                <View className="px-5 pt-8">
                    <Text
                        style={{ color: theme.colors.textMuted }}
                        className="text-xs uppercase tracking-widest mb-4 font-semibold"
                    >
                        CONTACT
                    </Text>

                    <TouchableOpacity
                        onPress={handleContact}
                        style={{ backgroundColor: theme.colors.surface }}
                        className="rounded-2xl px-4 py-4 flex-row items-center"
                    >
                        <View
                            style={{ backgroundColor: theme.colors.primary + "20" }}
                            className="w-10 h-10 rounded-xl items-center justify-center"
                        >
                            <Ionicons name="mail-outline" size={20} color={theme.colors.primary} />
                        </View>
                        <View className="ml-3 flex-1">
                            <Text style={{ color: theme.colors.text }} className="text-base font-semibold">
                                Email Support
                            </Text>
                            <Text style={{ color: theme.colors.textMuted }} className="text-sm">
                                support@qrscanner.app
                            </Text>
                        </View>
                        <Ionicons name="chevron-forward" size={20} color={theme.colors.textMuted} />
                    </TouchableOpacity>
                </View>

                {/* App Info */}
                <View className="px-5 pt-8 items-center">
                    <Text style={{ color: theme.colors.textMuted }} className="text-sm">
                        QR Scanner v1.0.0
                    </Text>
                    <Text style={{ color: theme.colors.textMuted }} className="text-xs mt-1">
                        © 2024 QR Scanner. All rights reserved.
                    </Text>
                </View>
            </ScrollView>
        </View>
    );
}
