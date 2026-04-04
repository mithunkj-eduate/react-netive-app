// app/index.tsx
import React, { useRef, useEffect, useState } from "react";
import {
  Linking,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Alert,
  BackHandler,
} from "react-native";
import { WebView } from "react-native-webview";
import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import NetInfo from "@react-native-community/netinfo";

export default function WebViewApp() {
  const targetUrl = "https://ai.shareurinterest.com";
  const webViewRef = useRef<WebView>(null);

  const [isConnected, setIsConnected] = useState<boolean>(true);
  const [canGoBack, setCanGoBack] = useState<boolean>(false);

  // Internet + Location
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setIsConnected(state.isConnected ?? false);
    });

    NetInfo.fetch().then((state) =>
      setIsConnected(state.isConnected ?? false)
    );

    Location.requestForegroundPermissionsAsync();

    return () => unsubscribe();
  }, []);

  // 🔥 Android Back Button Handling
  useEffect(() => {
    const backAction = () => {
      if (webViewRef.current && canGoBack) {
        webViewRef.current.goBack(); // Go back in WebView
        return true;
      } else {
        Alert.alert("Exit App", "Do you want to close the app?", [
          { text: "Cancel", style: "cancel" },
          { text: "YES", onPress: () => BackHandler.exitApp() },
        ]);
        return true;
      }
    };

    const backHandler = BackHandler.addEventListener(
      "hardwareBackPress",
      backAction
    );

    return () => backHandler.remove();
  }, [canGoBack]);

  const handleRefresh = () => {
    if (isConnected) {
      webViewRef.current?.reload();
    }
  };

  const handleError = (syntheticEvent: any) => {
    const { nativeEvent } = syntheticEvent;

    Alert.alert(
      "Loading Failed",
      `Code: ${nativeEvent.code || "Unknown"}\nDescription: ${
        nativeEvent.description || "Check your internet"
      }`
    );
  };

  // ❌ No Internet Screen
  if (!isConnected) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.center}>
          <Ionicons name="cloud-offline-outline" size={90} color="#888" />
          <Text style={styles.noInternetTitle}>No Internet Connection</Text>
          <Text style={styles.noInternetText}>
            Please check your connection and try again
          </Text>

          <TouchableOpacity style={styles.retryBtn} onPress={handleRefresh}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Navbar */}
      <View style={styles.navbar}>
        <Text style={styles.navTitle}>Share Ur Interest</Text>

        <TouchableOpacity style={styles.refreshBtn} onPress={handleRefresh}>
          <Ionicons name="refresh" size={24} color="white" />
        </TouchableOpacity>
      </View>

      {/* WebView */}
      <WebView
        ref={webViewRef}
        source={{ uri: targetUrl }}
        style={{ flex: 1 }}
        javaScriptEnabled={true}
        domStorageEnabled={true}
        startInLoadingState={true}
        originWhitelist={["*"]}
        allowsInlineMediaPlayback={true}
        cacheEnabled={true}
        onNavigationStateChange={(navState) => {
          setCanGoBack(navState.canGoBack);
        }}
        onShouldStartLoadWithRequest={(event) => {
          const url = event.url;

          if (
            url.startsWith("tel:") ||
            url.includes("maps.google.com") ||
            url.includes("geo:")
          ) {
            Linking.openURL(url);
            return false;
          }

          return true;
        }}
        onError={handleError}
        onHttpError={handleError}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    paddingBottom: 50,
  },

  navbar: {
    height: 60,
    backgroundColor: "#4f46e5",
    justifyContent: "center",
    alignItems: "center",
  },

  navTitle: {
    color: "white",
    fontSize: 18,
    fontWeight: "bold",
  },

  refreshBtn: {
    position: "absolute",
    right: 15,
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 30,
  },

  noInternetTitle: {
    fontSize: 24,
    fontWeight: "bold",
    marginTop: 20,
    color: "#333",
  },

  noInternetText: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    marginTop: 10,
  },

  retryBtn: {
    marginTop: 40,
    backgroundColor: "#4f46e5",
    paddingHorizontal: 50,
    paddingVertical: 14,
    borderRadius: 10,
  },

  retryText: {
    color: "white",
    fontSize: 17,
    fontWeight: "600",
  },
});