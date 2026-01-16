import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
    Alert,
    FlatList,
    RefreshControl,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../context/ThemeContext";
import {
    clearHistory,
    deleteHistoryItem,
    formatTimestamp,
    getBarcodeTypeName,
    getHistory,
    isValidUrl,
} from "../../utils/storage";

export default function HistoryScreen() {
    const [history, setHistory] = useState([]);
    const [refreshing, setRefreshing] = useState(false);
    const router = useRouter();
    const { theme } = useTheme();
    const insets = useSafeAreaInsets();

    const loadHistory = async () => {
        const data = await getHistory();
        setHistory(data);
    };

    useFocusEffect(
        useCallback(() => {
            loadHistory();
        }, [])
    );

    const onRefresh = async () => {
        setRefreshing(true);
        await loadHistory();
        setRefreshing(false);
    };

    const handleDeleteItem = (id) => {
        Alert.alert("Delete Scan", "Are you sure you want to delete this scan?", [
            { text: "Cancel", style: "cancel" },
            {
                text: "Delete",
                style: "destructive",
                onPress: async () => {
                    await deleteHistoryItem(id);
                    await loadHistory();
                },
            },
        ]);
    };

    const handleClearAll = () => {
        if (history.length === 0) return;
        Alert.alert("Clear History", "Delete all scan history?", [
            { text: "Cancel", style: "cancel" },
            {
                text: "Clear All",
                style: "destructive",
                onPress: async () => {
                    await clearHistory();
                    await loadHistory();
                },
            },
        ]);
    };

    const handleItemPress = (item) => {
        router.push({
            pathname: "/history-detail",
            params: { id: item.id, type: item.type, data: item.data, timestamp: item.timestamp },
        });
    };

    // Get icon and color based on scan type
    const getIconConfig = (type, data) => {
        const isUrl = isValidUrl(data);
        const isQr = type === "qr" || type === "org.iso.QRCode";

        if (isUrl) {
            return { icon: "link", bg: "#22C55E", color: "#ffffff" };
        }
        if (isQr) {
            return { icon: "qr-code", bg: "#42a5f5", color: "#ffffff" };
        }
        // Barcode types
        if (type === "code128" || type === "code39" || type === "code93") {
            return { icon: "reorder-three", bg: "#42a5f5", color: "#ffffff" };
        }
        if (type === "ean13" || type === "ean8") {
            return { icon: "barcode", bg: "#8B5CF6", color: "#ffffff" };
        }
        return { icon: "qr-code", bg: "#42a5f5", color: "#ffffff" };
    };

    const renderItem = ({ item }) => {
        const iconConfig = getIconConfig(item.type, item.data);
        const isUrl = isValidUrl(item.data);

        return (
            <TouchableOpacity
                onPress={() => handleItemPress(item)}
                onLongPress={() => handleDeleteItem(item.id)}
                style={{ backgroundColor: theme.colors.surface }}
                className="rounded-2xl p-4 mb-3 flex-row items-center"
                activeOpacity={0.7}
            >
                {/* Icon */}
                <View
                    style={{ backgroundColor: iconConfig.bg }}
                    className="w-12 h-12 rounded-xl items-center justify-center"
                >
                    <Ionicons name={iconConfig.icon} size={24} color={iconConfig.color} />
                </View>

                {/* Content */}
                <View className="flex-1 ml-4">
                    <View className="flex-row items-center mb-1">
                        <Text style={{ color: theme.colors.textMuted }} className="text-xs">
                            {getBarcodeTypeName(item.type)}
                        </Text>
                        {isUrl && (
                            <View
                                style={{ backgroundColor: "#22C55E" }}
                                className="px-2 py-0.5 rounded ml-2"
                            >
                                <Text className="text-white text-xs font-semibold">URL</Text>
                            </View>
                        )}
                    </View>
                    <Text
                        style={{ color: isUrl ? "#22C55E" : theme.colors.text }}
                        className="text-base font-medium"
                        numberOfLines={1}
                    >
                        {item.data}
                    </Text>
                    <Text style={{ color: theme.colors.textMuted }} className="text-xs mt-1">
                        {formatTimestamp(item.timestamp)}
                    </Text>
                </View>

                {/* Chevron */}
                <Ionicons name="chevron-forward" size={20} color={theme.colors.textMuted} />
            </TouchableOpacity>
        );
    };

    const renderEmptyState = () => (
        <View className="flex-1 items-center justify-center px-8">
            <View
                style={{ backgroundColor: theme.colors.surface }}
                className="w-24 h-24 rounded-full items-center justify-center mb-6"
            >
                <Ionicons name="time-outline" size={48} color={theme.colors.textMuted} />
            </View>
            <Text style={{ color: theme.colors.text }} className="text-xl font-bold text-center mb-2">
                No Scans Yet
            </Text>
            <Text style={{ color: theme.colors.textSecondary }} className="text-center leading-6">
                Your scan history will appear here. Start by scanning a QR code or barcode!
            </Text>
        </View>
    );

    return (
        <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
            {/* Header */}
            <View
                style={{ paddingTop: insets.top + 10 }}
                className="flex-row items-center justify-between px-5 pb-4"
            >
                <Text style={{ color: theme.colors.text }} className="text-3xl font-bold">
                    History
                </Text>
                {history.length > 0 && (
                    <TouchableOpacity
                        onPress={handleClearAll}
                        style={{
                            backgroundColor: theme.colors.error + "20",
                            borderWidth: 1,
                            borderColor: theme.colors.error + "40",
                        }}
                        className="px-4 py-2 rounded-lg"
                    >
                        <Text style={{ color: theme.colors.error }} className="font-semibold text-sm">
                            Clear All
                        </Text>
                    </TouchableOpacity>
                )}
            </View>

            <FlatList
                data={history}
                renderItem={renderItem}
                keyExtractor={(item) => item.id}
                contentContainerStyle={{
                    paddingHorizontal: 20,
                    paddingBottom: 20,
                    paddingTop: 10,
                    flexGrow: 1,
                }}
                ListEmptyComponent={renderEmptyState}
                refreshControl={
                    <RefreshControl
                        refreshing={refreshing}
                        onRefresh={onRefresh}
                        tintColor={theme.colors.primary}
                    />
                }
                showsVerticalScrollIndicator={false}
            />
        </View>
    );
}
