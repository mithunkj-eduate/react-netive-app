import React, { useRef, useEffect } from "react";
import {
  Linking,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Alert,
} from "react-native";
import { WebView } from "react-native-webview";
import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";

export default function HelloWorldApp() {
  const targetUrl = "https://apisr.shareurinterest.com"; // Change to https:// if possible in future
  const webViewRef = useRef<WebView>(null);

  // Request location permission
  useEffect(() => {
    (async () => {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        console.log("Location permission denied");
      }
    })();
  }, []);

  const handleNavigation = (event: any) => {
    const { url } = event;

    if (url.startsWith("tel:")) {
      Linking.openURL(url);
      return false;
    }

    if (
      url.includes("maps.google.com") ||
      url.includes("geo:") ||
      url.includes("google.com/maps")
    ) {
      Linking.openURL(url);
      return false;
    }

    return true;
  };

  const handleError = (syntheticEvent: any) => {
    const { nativeEvent } = syntheticEvent;
    console.log("WebView Error:", nativeEvent);
    Alert.alert(
      "Loading Error",
      `Failed to load page.\nCode: ${nativeEvent.code}\nDomain: ${nativeEvent.domain}\nDescription: ${nativeEvent.description}`,
    );
  };

  const handleRefresh = () => {
    webViewRef.current?.reload();
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Navbar */}
      <View style={styles.navbar}>
        <Text style={styles.navTitle}>Share Ur Interest</Text>

        <TouchableOpacity style={styles.refreshBtn} onPress={handleRefresh}>
          <Ionicons name="refresh" size={22} color="white" />
        </TouchableOpacity>
      </View>

      {/* WebView */}
      <View style={{ flex: 1 }}>
        {Platform.OS === "web" ? (
          <iframe
            src={targetUrl}
            style={{ width: "100%", height: "100%", border: "none" }}
          />
        ) : (
          <WebView
            ref={webViewRef}
            source={{ uri: targetUrl }}
            style={{ flex: 1 }}
            onShouldStartLoadWithRequest={handleNavigation}
            onError={handleError}
            onHttpError={handleError}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            startInLoadingState={true}
            originWhitelist={["*"]}
            allowsInlineMediaPlayback={true}
            cacheEnabled={true} // ← helps with reloading
            incognito={false} // ← keep cache
            onLoadStart={() => console.log("WebView started loading")}
            onLoadEnd={() => console.log("WebView finished loading")}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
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
});
