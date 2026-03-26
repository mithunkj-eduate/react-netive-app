// import React, { useRef, useEffect } from "react";
// import {
//   Linking,
//   Platform,
//   SafeAreaView,
//   StyleSheet,
//   Text,
//   TouchableOpacity,
//   View,
//   Alert,
// } from "react-native";
// import { WebView } from "react-native-webview";
// import { Ionicons } from "@expo/vector-icons";
// import * as Location from "expo-location";

// export default function HelloWorldApp() {
//   const targetUrl = "https://apisr.shareurinterest.com"; // Change to https:// if possible in future
//   const webViewRef = useRef<WebView>(null);

//   // Request location permission
//   useEffect(() => {
//     (async () => {
//       const { status } = await Location.requestForegroundPermissionsAsync();
//       if (status !== "granted") {
//         console.log("Location permission denied");
//       }
//     })();
//   }, []);

//   const handleNavigation = (event: any) => {
//     const { url } = event;

//     if (url.startsWith("tel:")) {
//       Linking.openURL(url);
//       return false;
//     }

//     if (
//       url.includes("maps.google.com") ||
//       url.includes("geo:") ||
//       url.includes("google.com/maps")
//     ) {
//       Linking.openURL(url);
//       return false;
//     }

//     return true;
//   };

//   const handleError = (syntheticEvent: any) => {
//     const { nativeEvent } = syntheticEvent;
//     console.log("WebView Error:", nativeEvent);
//     Alert.alert(
//       "Loading Error",
//       `Failed to load page.\nCode: ${nativeEvent.code}\nDomain: ${nativeEvent.domain}\nDescription: ${nativeEvent.description}`,
//     );
//   };

//   const handleRefresh = () => {
//     webViewRef.current?.reload();
//   };

//   return (
//     <SafeAreaView style={styles.container}>
//       {/* Navbar */}
//       <View style={styles.navbar}>
//         <Text style={styles.navTitle}>Share Ur Interest</Text>

//         <TouchableOpacity style={styles.refreshBtn} onPress={handleRefresh}>
//           <Ionicons name="refresh" size={22} color="white" />
//         </TouchableOpacity>
//       </View>

//       {/* WebView */}
//       <View style={{ flex: 1 }}>
//         {Platform.OS === "web" ? (
//           <iframe
//             src={targetUrl}
//             style={{ width: "100%", height: "100%", border: "none" }}
//           />
//         ) : (
//           <WebView
//             ref={webViewRef}
//             source={{ uri: targetUrl }}
//             style={{ flex: 1 }}
//             onShouldStartLoadWithRequest={handleNavigation}
//             onError={handleError}
//             onHttpError={handleError}
//             javaScriptEnabled={true}
//             domStorageEnabled={true}
//             startInLoadingState={true}
//             originWhitelist={["*"]}
//             allowsInlineMediaPlayback={true}
//             cacheEnabled={true} // ← helps with reloading
//             incognito={false} // ← keep cache
//             onLoadStart={() => console.log("WebView started loading")}
//             onLoadEnd={() => console.log("WebView finished loading")}
//           />
//         )}
//       </View>
//     </SafeAreaView>
//   );
// }

// const styles = StyleSheet.create({
//   container: { flex: 1, backgroundColor: "#fff", paddingBottom: 50 },
//   navbar: {
//     height: 60,
//     backgroundColor: "#4f46e5",
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   navTitle: {
//     color: "white",
//     fontSize: 18,
//     fontWeight: "bold",
//   },
//   refreshBtn: {
//     position: "absolute",
//     right: 15,
//   },
// });


// app/index.tsx
import React, { useRef, useEffect, useState } from "react";
import {
  Linking,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Alert,
  ActivityIndicator,
} from "react-native";
import { WebView } from "react-native-webview";
import { Ionicons } from "@expo/vector-icons";
import * as Location from "expo-location";
import NetInfo from "@react-native-community/netinfo";

export default function WebViewApp() {
  const targetUrl = "https://apisr.shareurinterest.com";
  const webViewRef = useRef<WebView>(null);

  const [isConnected, setIsConnected] = useState<boolean>(true);
  // const [isLoading, setIsLoading] = useState<boolean>(true);

  // Check internet + request location
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setIsConnected(state.isConnected ?? false);
    });

    // Initial internet check
    NetInfo.fetch().then((state) => setIsConnected(state.isConnected ?? false));

    // Location permission
    Location.requestForegroundPermissionsAsync();

    return () => unsubscribe();
  }, []);

  const handleRefresh = () => {
    if (isConnected) {
      // setIsLoading(true);
      webViewRef.current?.reload();
    }
  };

  const handleError = (syntheticEvent: any) => {
    const { nativeEvent } = syntheticEvent;
    console.log("WebView Error:", nativeEvent);

    Alert.alert(
      "Loading Failed",
      `Code: ${nativeEvent.code || "Unknown"}\nDescription: ${nativeEvent.description || "Please check your internet connection"}`
    );
  };

  // Show No Internet Screen
  if (!isConnected) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.center}>
          <Ionicons name="cloud-offline-outline" size={90} color="#888" />
          <Text style={styles.noInternetTitle}>No Internet Connection</Text>
          <Text style={styles.noInternetText}>
            Please check your Wi-Fi or mobile data and try again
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
        onShouldStartLoadWithRequest={(event) => {
          const url = event.url;
          if (url.startsWith("tel:") || url.includes("maps.google.com") || url.includes("geo:")) {
            Linking.openURL(url);
            return false;
          }
          return true;
        }}
        onError={handleError}
        onHttpError={handleError}
        // onLoadStart={() => setIsLoading(true)}
        // onLoadEnd={() => setIsLoading(false)}
        // onLoad={() => setIsLoading(false)}
      />

      {/* Loading Indicator */}
      {/* {isLoading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color="#4f46e5" />
        </View>
      )} */}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff", paddingBottom: 50 },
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
  loadingOverlay: {
    position: "absolute",
    top: 60,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(255,255,255,0.75)",
    justifyContent: "center",
    alignItems: "center",
  },
});