import { Stack, useRouter } from "expo-router";
import React, { useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function RootLayout() {
  const router = useRouter();

  useEffect(() => {
    const checkLogin = async () => {
      const token = await AsyncStorage.getItem("jwt-token");
      if (token) {
        router.replace("../(home)");
      } else {
        router.replace("/(auth)/login");
      }
    };
    checkLogin();
  }, [router]);

  return <Stack screenOptions={{ headerShown: false }} />;
  
}
