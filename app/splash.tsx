import React from "react";
import { View, Text, ActivityIndicator, StyleSheet, Image } from "react-native";

export default function SplashScreen() {
  return (
    <View style={styles.container}>
      <Image
        source={require("../assets/images/icon.png")}
        style={styles.logo}
        resizeMode="contain"
      />
      <Text style={styles.title}>Ecommerce App</Text>
      <ActivityIndicator size="large" color="#E57373" style={{ marginTop: 15 }} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },
  logo: { width: 100, height: 100, marginBottom: 20 },
  title: { fontSize: 22, color: "#E57373", fontWeight: "bold" },
});
