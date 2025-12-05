import React from "react";
import { Tabs } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import {  StyleSheet } from "react-native";

export default function HomeTabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarBackground: () => (
          <LinearGradient
            colors={["#FF4C4C", "#FF758C"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFillObject}
          />
        ),
        tabBarStyle: {
          borderTopWidth: 0,
          height: 70,
          elevation: 10,
          shadowColor: "#000",
          shadowOpacity: 0.2,
          shadowOffset: { width: 0, height: -2 },
          shadowRadius: 8,
        },
        tabBarActiveTintColor: "#fff",
        tabBarInactiveTintColor: "rgba(255,255,255,0.7)",
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "600",
          marginBottom: 5,
        },
      }}
    >
      {/* 🏠 Trang chủ */}
      <Tabs.Screen
        name="index"
        options={{
          title: "Trang chủ",
          tabBarIcon: ({ color, focused, size }) => (
            <Ionicons
              name={focused ? "home" : "home-outline"}
              size={24}
              color={color}
            />
          ),
        }}
      />

      {/* 🛒 Giỏ hàng */}
      <Tabs.Screen
        name="cart/index"
        options={{
          title: "Giỏ hàng",
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? "cart" : "cart-outline"}
              size={24}
              color={color}
            />
          ),
        }}
      />

      {/* 📦 Đơn hàng */}
      <Tabs.Screen
        name="order/index"
        options={{
          title: "Đơn hàng",
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? "cube" : "cube-outline"}
              size={24}
              color={color}
            />
          ),
        }}
      />

      {/* 👤 Hồ sơ */}
      <Tabs.Screen
        name="profile/index"
        options={{
          title: "Tài khoản",
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? "person" : "person-outline"}
              size={24}
              color={color}
            />
          ),
        }}
      />

      {/* Ẩn các route con */}
      <Tabs.Screen name="cart/checkout" options={{ href: null }} />
      <Tabs.Screen name="cart/payment" options={{ href: null }} />
         <Tabs.Screen name="cart/payment-success" options={{ href: null }} />
      <Tabs.Screen name="order/trackking" options={{ href: null }} />
      <Tabs.Screen name="detail/index" options={{ href: null }} />
      <Tabs.Screen name="detail/[id]" options={{ href: null }} />
      <Tabs.Screen name="(search)/index" options={{ href: null }} />
      <Tabs.Screen name="products/index" options={{ href: null }} />
    </Tabs>
  );
}
