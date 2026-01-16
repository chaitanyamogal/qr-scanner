import AsyncStorage from "@react-native-async-storage/async-storage";

const STORAGE_KEY = "@qr_scanner_history";
const FAVORITES_KEY = "@qr_scanner_favorites";

/**
 * Save a scanned item to history
 * @param {Object} item - { id, type, data, timestamp }
 */
export async function saveScannedItem(item) {
    try {
        const history = await getHistory();
        const updatedHistory = [item, ...history];
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedHistory));
        return true;
    } catch (error) {
        console.error("Error saving scanned item:", error);
        return false;
    }
}

/**
 * Get all scan history
 * @returns {Array} Array of scanned items
 */
export async function getHistory() {
    try {
        const data = await AsyncStorage.getItem(STORAGE_KEY);
        return data ? JSON.parse(data) : [];
    } catch (error) {
        console.error("Error getting history:", error);
        return [];
    }
}

/**
 * Get a single history item by ID
 * @param {string} id - Item ID
 * @returns {Object|null} The item or null if not found
 */
export async function getHistoryItem(id) {
    try {
        const history = await getHistory();
        return history.find((item) => item.id === id) || null;
    } catch (error) {
        console.error("Error getting history item:", error);
        return null;
    }
}

/**
 * Delete a single history item
 * @param {string} id - Item ID to delete
 */
export async function deleteHistoryItem(id) {
    try {
        const history = await getHistory();
        const updatedHistory = history.filter((item) => item.id !== id);
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(updatedHistory));
        return true;
    } catch (error) {
        console.error("Error deleting history item:", error);
        return false;
    }
}

/**
 * Clear all scan history
 */
export async function clearHistory() {
    try {
        await AsyncStorage.removeItem(STORAGE_KEY);
        return true;
    } catch (error) {
        console.error("Error clearing history:", error);
        return false;
    }
}

/**
 * Get friendly name for barcode type
 * @param {string} type - Barcode type from scanner
 * @returns {string} Human-readable type name
 */
export function getBarcodeTypeName(type) {
    const typeMap = {
        qr: "QR Code",
        ean13: "EAN-13",
        ean8: "EAN-8",
        upc_a: "UPC-A",
        upc_e: "UPC-E",
        code39: "Code 39",
        code93: "Code 93",
        code128: "Code 128",
        codabar: "Codabar",
        itf14: "ITF-14",
        pdf417: "PDF417",
        aztec: "Aztec",
        datamatrix: "Data Matrix",
    };
    return typeMap[type] || type;
}

/**
 * Check if a string is a valid URL
 * @param {string} str - String to check
 * @returns {boolean}
 */
export function isValidUrl(str) {
    try {
        const url = new URL(str);
        return url.protocol === "http:" || url.protocol === "https:";
    } catch {
        return false;
    }
}

/**
 * Format timestamp to readable date
 * @param {string} timestamp - ISO timestamp
 * @returns {string} Formatted date string
 */
export function formatTimestamp(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return "Just now";
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;

    return date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
    });
}

// ===== FAVORITES FUNCTIONS =====

/**
 * Add item to favorites
 */
export async function addToFavorites(item) {
    try {
        const favorites = await getFavorites();
        // Check if already in favorites
        if (favorites.some(fav => fav.id === item.id)) {
            return true;
        }
        const updatedFavorites = [{ ...item, favoritedAt: new Date().toISOString() }, ...favorites];
        await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(updatedFavorites));
        return true;
    } catch (error) {
        console.error("Error adding to favorites:", error);
        return false;
    }
}

/**
 * Remove item from favorites
 */
export async function removeFromFavorites(id) {
    try {
        const favorites = await getFavorites();
        const updatedFavorites = favorites.filter(item => item.id !== id);
        await AsyncStorage.setItem(FAVORITES_KEY, JSON.stringify(updatedFavorites));
        return true;
    } catch (error) {
        console.error("Error removing from favorites:", error);
        return false;
    }
}

/**
 * Get all favorites
 */
export async function getFavorites() {
    try {
        const data = await AsyncStorage.getItem(FAVORITES_KEY);
        return data ? JSON.parse(data) : [];
    } catch (error) {
        console.error("Error getting favorites:", error);
        return [];
    }
}

/**
 * Check if item is in favorites
 */
export async function isFavorite(id) {
    try {
        const favorites = await getFavorites();
        return favorites.some(item => item.id === id);
    } catch (error) {
        console.error("Error checking favorite:", error);
        return false;
    }
}

/**
 * Toggle favorite status
 */
export async function toggleFavorite(item) {
    const isAlreadyFavorite = await isFavorite(item.id);
    if (isAlreadyFavorite) {
        return { success: await removeFromFavorites(item.id), isFavorite: false };
    } else {
        return { success: await addToFavorites(item), isFavorite: true };
    }
}

