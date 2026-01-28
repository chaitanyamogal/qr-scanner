import { Ionicons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import * as MediaLibrary from "expo-media-library";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as Sharing from "expo-sharing";
import * as WebBrowser from "expo-web-browser";
import { useEffect, useRef, useState } from "react";
import {
    Alert,
    ScrollView,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import QRCode from "react-native-qrcode-svg";
import { captureRef } from "react-native-view-shot";
import { useTheme } from "../context/ThemeContext";
import {
    deleteHistoryItem,
    formatTimestamp,
    getBarcodeTypeName,
    isFavorite,
    isValidUrl,
    toggleFavorite,
} from "../utils/storage";

export default function HistoryDetailScreen() {
    const { id, type, data, timestamp } = useLocalSearchParams();
    const router = useRouter();
    const [copied, setCopied] = useState(false);
    const [saving, setSaving] = useState(false);
    const [sharing, setSharing] = useState(false);
    const [isFav, setIsFav] = useState(false);
    const codeRef = useRef(null);
    const { theme } = useTheme();

    const isUrl = isValidUrl(data);
    const typeName = getBarcodeTypeName(type);
    const isQrCode = type === "qr" || type === "org.iso.QRCode";

    useEffect(() => {
        checkFavorite();
    }, []);

    const checkFavorite = async () => {
        const fav = await isFavorite(id);
        setIsFav(fav);
    };

    const handleToggleFavorite = async () => {
        const item = { id, type, data, timestamp };
        const result = await toggleFavorite(item);
        setIsFav(result.isFavorite);
    };

    const handleCopy = async () => {
        await Clipboard.setStringAsync(data);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleShareWithImage = async () => {
        if (!codeRef.current || !isQrCode) {
            try {
                const { Share } = await import("react-native");
                await Share.share({ message: data, title: `Scanned ${typeName}` });
            } catch (error) {
                console.error("Error sharing:", error);
            }
            return;
        }

        try {
            setSharing(true);
            const uri = await captureRef(codeRef, { format: "png", quality: 1 });
            const isAvailable = await Sharing.isAvailableAsync();
            if (isAvailable) {
                await Sharing.shareAsync(uri, { mimeType: "image/png", dialogTitle: `Share ${typeName}` });
            } else {
                const { Share } = await import("react-native");
                await Share.share({ message: data, title: `Scanned ${typeName}` });
            }
        } catch (error) {
            Alert.alert("Error", "Failed to share.");
        } finally {
            setSharing(false);
        }
    };

    const handleOpenUrl = async () => {
        try {
            await WebBrowser.openBrowserAsync(data);
        } catch (error) {
            Alert.alert("Error", "Could not open this URL");
        }
    };

    const handleSearchGoogle = async () => {
        try {
            const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(data)}`;
            await WebBrowser.openBrowserAsync(searchUrl);
        } catch (error) {
            Alert.alert("Error", "Could not open search");
        }
    };

    const handleSaveCode = async () => {
        if (!codeRef.current || !isQrCode) {
            Alert.alert("Info", "Only QR codes can be saved as images.");
            return;
        }
        try {
            setSaving(true);
            const { status } = await MediaLibrary.requestPermissionsAsync();
            if (status !== "granted") {
                Alert.alert("Permission Required", "Please grant permission to save images.");
                return;
            }
            const uri = await captureRef(codeRef, { format: "png", quality: 1 });
            await MediaLibrary.saveToLibraryAsync(uri);
            Alert.alert("Saved!", "QR code image saved to your gallery.");
        } catch (error) {
            Alert.alert("Error", "Failed to save image.");
        } finally {
            setSaving(false);
        }
    };

    const handleDelete = () => {
        Alert.alert("Delete Scan", "Delete this scan from history?", [
            { text: "Cancel", style: "cancel" },
            {
                text: "Delete",
                style: "destructive",
                onPress: async () => {
                    await deleteHistoryItem(id);
                    router.back();
                },
            },
        ]);
    };

    const ActionButton = ({ icon, label, onPress, disabled, color }) => (
        <TouchableOpacity
            onPress={onPress}
            disabled={disabled}
            style={{ backgroundColor: theme.colors.surface, borderRadius: 16, padding: 12, alignItems: "center", flex: 1, marginHorizontal: 4 }}
        >
            <View style={{ width: 44, height: 44, borderRadius: 22, backgroundColor: color || theme.colors.primary, alignItems: "center", justifyContent: "center", marginBottom: 8 }}>
                <Ionicons name={icon} size={22} color="white" />
            </View>
            <Text style={{ color: theme.colors.text, fontSize: 11, textAlign: "center", fontWeight: "500" }} numberOfLines={2}>{label}</Text>
        </TouchableOpacity>
    );

    return (
        <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
            <ScrollView className="flex-1" contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
                {/* Type Badge & Favorite */}
                <View className="flex-row items-center justify-between mb-4">
                    <View style={{ backgroundColor: `${theme.colors.primary}20` }} className="px-4 py-2 rounded-full">
                        <Text style={{ color: theme.colors.primary }} className="font-semibold text-sm">{typeName}</Text>
                    </View>
                    <TouchableOpacity onPress={handleToggleFavorite} className="p-2">
                        <Ionicons name={isFav ? "heart" : "heart-outline"} size={28} color={isFav ? theme.colors.error : theme.colors.textMuted} />
                    </TouchableOpacity>
                </View>

                {/* Code Display */}
                <View className="items-center mb-4">
                    {isQrCode ? (
                        <View ref={codeRef} className="bg-white p-4 rounded-2xl" collapsable={false}>
                            <QRCode value={data || " "} size={140} backgroundColor="white" />
                        </View>
                    ) : (
                        <View style={{ backgroundColor: theme.colors.surface, width: 180, height: 180 }} className="rounded-2xl items-center justify-center">
                            <Ionicons name="barcode-outline" size={70} color={theme.colors.primary} />
                            <Text style={{ color: theme.colors.textSecondary }} className="text-sm mt-2">{typeName}</Text>
                        </View>
                    )}
                </View>

                {/* Timestamp */}
                <View className="items-center mb-4">
                    <Text style={{ color: theme.colors.textSecondary }} className="text-sm">Scanned {formatTimestamp(timestamp)}</Text>
                </View>

                {/* Content */}
                <View style={{ backgroundColor: theme.colors.surface }} className="rounded-2xl p-4 mb-4">
                    <Text style={{ color: theme.colors.textMuted }} className="text-xs uppercase tracking-wider mb-2">Scanned Content</Text>
                    <Text style={{ color: theme.colors.text }} className="text-base leading-6" selectable>{data}</Text>
                </View>

                {/* Horizontal Action Buttons */}
                <View className="flex-row mb-4">
                    {isUrl && (
                        <ActionButton icon="open-outline" label="Open Link" onPress={handleOpenUrl} color={theme.colors.primary} />
                    )}
                    {!isUrl && (
                        <ActionButton icon="search-outline" label="Search" onPress={handleSearchGoogle} color="#4285F4" />
                    )}
                    {isQrCode && (
                        <ActionButton icon="download-outline" label={saving ? "Saving..." : "Save QR"} onPress={handleSaveCode} disabled={saving} color={theme.colors.accent} />
                    )}
                    <ActionButton icon="share-outline" label={sharing ? "Sharing..." : "Share"} onPress={handleShareWithImage} disabled={sharing} color="#22C55E" />
                    <ActionButton icon={copied ? "checkmark-circle" : "copy-outline"} label={copied ? "Copied!" : "Copy"} onPress={handleCopy} color={copied ? theme.colors.success : "#F59E0B"} />
                </View>

                {/* Ad Space Placeholder */}
                <View style={{ backgroundColor: theme.colors.surface, borderRadius: 12, height: 100, alignItems: "center", justifyContent: "center", marginBottom: 16 }}>
                    <Text style={{ color: theme.colors.textMuted, fontSize: 12 }}>Ad Space</Text>
                </View>

                {/* Delete Button */}
                <TouchableOpacity onPress={handleDelete} style={{ backgroundColor: `${theme.colors.error}10`, borderColor: `${theme.colors.error}30` }} className="border py-3 rounded-xl flex-row items-center justify-center">
                    <Ionicons name="trash-outline" size={20} color={theme.colors.error} />
                    <Text style={{ color: theme.colors.error }} className="font-semibold ml-2">Delete from History</Text>
                </TouchableOpacity>
            </ScrollView>
        </View>
    );
}
