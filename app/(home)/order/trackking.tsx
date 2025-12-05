import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  FlatList,
  Platform,
  ScrollView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams } from "expo-router";
import { callApi } from "../../../services/APIService";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface Product {
  productName: string;
}

interface OrderItem {
  orderItemId: number;
  quantity: number;
  product: Product;
}

interface Order {
  orderId: number;
  orderDate: string;
  totalAmount: number;
  orderStatus: string;
  orderItems: OrderItem[];
}

export default function TrackingScreen() {
  const { id } = useLocalSearchParams();
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadOrder = async () => {
      try {
        const email = await AsyncStorage.getItem("userEmail");
        if (!email || !id) throw new Error("Thiếu dữ liệu người dùng hoặc đơn hàng");

        const response = await callApi(`public/users/${email}/orders/${id}`, "GET");
        setOrder(response.data);
      } catch (error) {
        console.error("Lỗi tải chi tiết đơn hàng:", error);
      } finally {
        setLoading(false);
      }
    };
    loadOrder();
  }, [id]);

  if (loading) {
    return (
      <LinearGradient colors={["#FF4C4C", "#FF758C"]} style={styles.center}>
        <ActivityIndicator size="large" color="#fff" />
        <Text style={{ color: "#fff", marginTop: 10 }}>Đang tải đơn hàng...</Text>
      </LinearGradient>
    );
  }

  if (!order) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Không tìm thấy đơn hàng.</Text>
      </View>
    );
  }

  return (
    <LinearGradient colors={["#FF4C4C", "#FF758C"]} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.card}>
          <Text style={styles.header}>🚚 Theo dõi đơn #{order.orderId}</Text>

          <View style={styles.infoBox}>
            <Text style={styles.label}>
              <Text style={styles.bold}>Trạng thái: </Text>
              <Text
                style={{
                  color:
                    order.orderStatus === "PENDING"
                      ? "#f39c12"
                      : order.orderStatus === "DELIVERED"
                      ? "#27ae60"
                      : "#e74c3c",
                }}
              >
                {order.orderStatus}
              </Text>
            </Text>
            <Text style={styles.label}>
              <Text style={styles.bold}>Tổng tiền: </Text>
              {order.totalAmount?.toLocaleString("vi-VN")}₫
            </Text>
            <Text style={styles.label}>
              <Text style={styles.bold}>Ngày đặt: </Text>
              {order.orderDate}
            </Text>
          </View>

          <Text style={styles.sectionTitle}>🛍 Sản phẩm trong đơn</Text>
          <FlatList
            data={order.orderItems}
            keyExtractor={(item) => item.orderItemId.toString()}
            renderItem={({ item }) => (
              <View style={styles.item}>
                <Text style={styles.itemName}>{item.product.productName}</Text>
                <Text style={styles.itemQty}>Số lượng: {item.quantity}</Text>
              </View>
            )}
            ListEmptyComponent={
              <Text style={styles.emptyText}>Không có sản phẩm nào.</Text>
            }
          />
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: "center", alignItems: "center", paddingVertical: 25 },
  card: {
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 25,
    padding: 20,
    width: "90%",
    ...Platform.select({
      ios: { shadowColor: "#000", shadowOpacity: 0.15, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
      android: { elevation: 6 },
    }),
  },
  header: { fontSize: 24, fontWeight: "bold", color: "#FF4C4C", textAlign: "center", marginBottom: 20 },
  infoBox: { backgroundColor: "#fff", borderRadius: 15, padding: 15, marginBottom: 20, borderWidth: 1, borderColor: "#eee" },
  label: { fontSize: 16, marginBottom: 8, color: "#333" },
  bold: { fontWeight: "bold" },
  sectionTitle: { fontSize: 18, fontWeight: "bold", color: "#FF4C4C", marginBottom: 10 },
  item: { backgroundColor: "#fff", padding: 14, borderRadius: 10, borderWidth: 1, borderColor: "#eee", marginBottom: 10 },
  itemName: { fontWeight: "bold", fontSize: 16, color: "#333" },
  itemQty: { color: "#777", marginTop: 5 },
  emptyText: { textAlign: "center", color: "#777", marginTop: 15, fontSize: 15 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  errorText: { fontSize: 18, color: "red", fontWeight: "600" },
});
