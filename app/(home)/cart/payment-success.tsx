import React, { useEffect } from "react";
import { View, Text, ActivityIndicator, Alert, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { callApi } from "../../../services/APIService";

export default function PaymentSuccessScreen() {
  const router = useRouter();

  useEffect(() => {
    const finalizeOrder = async () => {
      try {
        const email = await AsyncStorage.getItem("userEmail");
        const cartId = await AsyncStorage.getItem("cartId");
        const total = await AsyncStorage.getItem("cartTotal");

        if (!email || !cartId || !total) {
          Alert.alert("Lỗi", "Thiếu thông tin để tạo đơn hàng!");
          router.replace("/(home)/order");
          return;
        }

        const data = {
          email,
          cartId: Number(cartId),
          totalAmount: Number(total),
          paymentMethod: "VNPAY",
        };

        const response = await callApi("public/orders/create", "POST", data);

        if (response.status === 200 || response.status === 201) {
          Alert.alert("🎉 Thành công!", "Đơn hàng của bạn đã được tạo!");
          router.replace("/(home)/order");
        } else {
          throw new Error("Tạo đơn hàng thất bại!");
        }
      } catch (error) {
        console.error("❌ Lỗi tạo đơn hàng:", error);
        Alert.alert("Lỗi", "Không thể tạo đơn hàng.");
        router.replace("/(home)/order");
      }
    };

    finalizeOrder();
  }, [router]);

  return (
    <View style={styles.container}>
      <ActivityIndicator size="large" color="#FF4C4C" />
      <Text style={styles.text}>Đang xác nhận thanh toán...</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center" },
  text: { marginTop: 20, fontSize: 16, color: "#444" },
});
