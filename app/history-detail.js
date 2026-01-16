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

    return (
        <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
            <ScrollView className="flex-1" contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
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
                <View className="items-center mb-6">
                    {isQrCode ? (
                        <View ref={codeRef} className="bg-white p-4 rounded-2xl" collapsable={false}>
                            <QRCode value={data || " "} size={150} backgroundColor="white" />
                        </View>
                    ) : (
                        <View style={{ backgroundColor: theme.colors.surface }} className="p-6 rounded-2xl items-center">
                            <Ionicons name="barcode-outline" size={80} color={theme.colors.primary} />
                            <Text style={{ color: theme.colors.textSecondary }} className="text-sm mt-2">{typeName}</Text>
                        </View>
                    )}
                </View>

                {/* Timestamp */}
                <View className="items-center mb-6">
                    <Text style={{ color: theme.colors.textSecondary }} className="text-sm">Scanned {formatTimestamp(timestamp)}</Text>
                </View>

                {/* Content */}
                <View style={{ backgroundColor: theme.colors.surface }} className="rounded-2xl p-5 mb-6">
                    <Text style={{ color: theme.colors.textMuted }} className="text-xs uppercase tracking-wider mb-2">Scanned Content</Text>
                    <Text style={{ color: theme.colors.text }} className="text-lg leading-7" selectable>{data}</Text>
                </View>

                {/* URL Info */}
                {isUrl && (
                    <View style={{ backgroundColor: `${theme.colors.success}10`, borderColor: `${theme.colors.success}30` }} className="border rounded-2xl p-4 mb-6 flex-row items-center">
                        <Ionicons name="globe-outline" size={24} color={theme.colors.success} />
                        <Text style={{ color: theme.colors.success }} className="ml-3 flex-1">This looks like a URL.</Text>
                    </View>
                )}

                {/* Actions */}
                <View className="gap-3">
                    {isUrl && (
                        <TouchableOpacity onPress={handleOpenUrl} style={{ backgroundColor: theme.colors.primary }} className="py-4 rounded-2xl flex-row items-center justify-center">
                            <Ionicons name="open-outline" size={22} color="white" />
                            <Text className="text-white font-bold text-lg ml-2">Open Link</Text>
                        </TouchableOpacity>
                    )}

                    {isQrCode && (
                        <TouchableOpacity onPress={handleSaveCode} disabled={saving} style={{ backgroundColor: saving ? theme.colors.surfaceLight : theme.colors.accent }} className="py-4 rounded-2xl flex-row items-center justify-center">
                            <Ionicons name={saving ? "hourglass-outline" : "download-outline"} size={22} color="white" />
                            <Text className="text-white font-bold text-lg ml-2">{saving ? "Saving..." : "Save QR Code"}</Text>
                        </TouchableOpacity>
                    )}

                    <TouchableOpacity onPress={handleShareWithImage} disabled={sharing} style={{ backgroundColor: theme.colors.surface, borderColor: theme.colors.border }} className="border py-4 rounded-2xl flex-row items-center justify-center">
                        <Ionicons name={sharing ? "hourglass-outline" : "share-outline"} size={22} color={theme.colors.textSecondary} />
                        <Text style={{ color: theme.colors.textSecondary }} className="font-semibold text-lg ml-2">{sharing ? "Sharing..." : isQrCode ? "Share with Image" : "Share"}</Text>
                    </TouchableOpacity>

                    <TouchableOpacity onPress={handleCopy} style={{ backgroundColor: copied ? `${theme.colors.success}20` : theme.colors.surface, borderColor: copied ? theme.colors.success : theme.colors.border }} className="py-4 rounded-2xl flex-row items-center justify-center border">
                        <Ionicons name={copied ? "checkmark-circle" : "copy-outline"} size={22} color={copied ? theme.colors.success : theme.colors.textSecondary} />
                        <Text style={{ color: copied ? theme.colors.success : theme.colors.textSecondary }} className="font-semibold text-lg ml-2">{copied ? "Copied!" : "Copy Text"}</Text>
                    </TouchableOpacity>

                    <TouchableOpacity onPress={handleDelete} style={{ backgroundColor: `${theme.colors.error}10`, borderColor: `${theme.colors.error}30` }} className="border py-4 rounded-2xl flex-row items-center justify-center mt-4">
                        <Ionicons name="trash-outline" size={22} color={theme.colors.error} />
                        <Text style={{ color: theme.colors.error }} className="font-semibold text-lg ml-2">Delete from History</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </View>
    );
}
