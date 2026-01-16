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
import { useTheme } from "../context/ThemeContext";
import {
    formatTimestamp,
    getBarcodeTypeName,
    getFavorites,
    isValidUrl,
    removeFromFavorites,
} from "../utils/storage";

export default function FavoritesScreen() {
    const [favorites, setFavorites] = useState([]);
    const [refreshing, setRefreshing] = useState(false);
    const router = useRouter();
    const { theme } = useTheme();

    const loadFavorites = async () => {
        const data = await getFavorites();
        setFavorites(data);
    };

    useFocusEffect(
        useCallback(() => {
            loadFavorites();
        }, [])
    );

    const onRefresh = async () => {
        setRefreshing(true);
        await loadFavorites();
        setRefreshing(false);
    };

    const handleRemoveFavorite = (id, data) => {
        Alert.alert(
            "Remove from Favorites",
            `Remove "${data.substring(0, 30)}..." from favorites?`,
            [
                { text: "Cancel", style: "cancel" },
                {
                    text: "Remove",
                    style: "destructive",
                    onPress: async () => {
                        await removeFromFavorites(id);
                        await loadFavorites();
                    },
                },
            ]
        );
    };

    const handleItemPress = (item) => {
        router.push({
            pathname: "/history-detail",
            params: {
                id: item.id,
                type: item.type,
                data: item.data,
                timestamp: item.timestamp,
            },
        });
    };

    const getIconForType = (type) => {
        if (type === "qr") return "qr-code";
        return "barcode";
    };

    const renderItem = ({ item }) => (
        <TouchableOpacity
            onPress={() => handleItemPress(item)}
            onLongPress={() => handleRemoveFavorite(item.id, item.data)}
            style={{ backgroundColor: theme.colors.surface }}
            className="rounded-2xl p-4 mb-3 flex-row items-center"
            activeOpacity={0.7}
        >
            {/* Icon */}
            <View
                style={{ backgroundColor: `${theme.colors.primary}20` }}
                className="w-12 h-12 rounded-xl items-center justify-center"
            >
                <Ionicons
                    name={getIconForType(item.type)}
                    size={24}
                    color={theme.colors.primary}
                />
            </View>

            {/* Content */}
            <View className="flex-1 ml-3">
                <View className="flex-row items-center mb-1">
                    <Text
                        style={{ color: theme.colors.textMuted }}
                        className="text-xs"
                    >
                        {getBarcodeTypeName(item.type)}
                    </Text>
                    {isValidUrl(item.data) && (
                        <View
                            style={{ backgroundColor: `${theme.colors.success}20` }}
                            className="px-2 py-0.5 rounded-full ml-2"
                        >
                            <Text style={{ color: theme.colors.success }} className="text-xs">
                                URL
                            </Text>
                        </View>
                    )}
                </View>
                <Text
                    style={{ color: theme.colors.text }}
                    className="text-base font-medium"
                    numberOfLines={1}
                    ellipsizeMode="tail"
                >
                    {item.data}
                </Text>
                <Text
                    style={{ color: theme.colors.textMuted }}
                    className="text-xs mt-1"
                >
                    {formatTimestamp(item.favoritedAt || item.timestamp)}
                </Text>
            </View>

            {/* Heart Icon */}
            <View className="mr-2">
                <Ionicons name="heart" size={20} color={theme.colors.error} />
            </View>

            {/* Arrow */}
            <Ionicons name="chevron-forward" size={20} color={theme.colors.textMuted} />
        </TouchableOpacity>
    );

    const renderEmptyState = () => (
        <View className="flex-1 items-center justify-center px-8">
            <View
                style={{ backgroundColor: theme.colors.surface }}
                className="w-24 h-24 rounded-full items-center justify-center mb-6"
            >
                <Ionicons name="heart-outline" size={48} color={theme.colors.textMuted} />
            </View>
            <Text
                style={{ color: theme.colors.text }}
                className="text-xl font-bold text-center mb-2"
            >
                No Favorites Yet
            </Text>
            <Text
                style={{ color: theme.colors.textSecondary }}
                className="text-center leading-6"
            >
                Bookmark your frequently used QR codes by tapping the heart icon on scan results.
            </Text>
        </View>
    );

    return (
        <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
            <FlatList
                data={favorites}
                renderItem={renderItem}
                keyExtractor={(item) => item.id}
                contentContainerStyle={{
                    paddingHorizontal: 20,
                    paddingTop: 20,
                    paddingBottom: 20,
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
