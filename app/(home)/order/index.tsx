import React, { useState } from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Platform,
  ScrollView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { callApi, DELETE_ID } from "../../../services/APIService";
import { useFocusEffect, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

interface Order {
  orderId: number;
  orderDate: string;
  totalAmount: number;
  orderStatus: string;
}

export default function OrderScreen() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  const loadOrders = async () => {
    setLoading(true);
    try {
      const email = await AsyncStorage.getItem("userEmail");
      if (!email) {
        Alert.alert("Thông báo", "Bạn chưa đăng nhập.");
        return;
      }
      const res = await callApi(`public/users/${email}/orders`, "GET");
      setOrders(res.data || []);
    } catch (error) {
      console.error("Lỗi tải danh sách đơn hàng:", error);
      Alert.alert("Lỗi", "Không thể tải danh sách đơn hàng.");
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      loadOrders();
    }, [])
  );

  const handleDelete = async (orderId: number) => {
    Alert.alert("Xác nhận", "Bạn có chắc muốn xóa đơn hàng này?", [
      { text: "Hủy", style: "cancel" },
      {
        text: "Xóa",
        style: "destructive",
        onPress: async () => {
          try {
            await DELETE_ID("admin/orders", orderId);
            Alert.alert("🗑 Thành công", "Đơn hàng đã bị xóa.");
            loadOrders();
          } catch (error) {
            console.error("Lỗi xóa đơn hàng:", error);
            Alert.alert("Lỗi", "Không thể xóa đơn hàng.");
          }
        },
      },
    ]);
  };

  const handlePressOrder = (orderId: number) => {
    // ✅ Điều hướng sang trang tracking
    router.push(`/order/trackking?id=${orderId}`);
  };

  if (loading) {
    return (
      <LinearGradient colors={["#FF4C4C", "#FF758C"]} style={styles.center}>
        <ActivityIndicator size="large" color="#fff" />
        <Text style={{ color: "#fff", marginTop: 10 }}>Đang tải đơn hàng...</Text>
      </LinearGradient>
    );
  }

  const renderOrderItem = ({ item }: { item: Order }) => (
    <TouchableOpacity onPress={() => handlePressOrder(item.orderId)}>
      <View style={styles.orderCard}>
        <View style={{ flex: 1 }}>
          <Text style={styles.orderId}>🧾 Mã đơn: {item.orderId}</Text>
          <Text style={styles.orderInfo}>Ngày đặt: {item.orderDate}</Text>
          <Text style={styles.orderInfo}>
            Tổng tiền: {item.totalAmount?.toLocaleString("vi-VN")}₫
          </Text>
          <Text
            style={[
              styles.status,
              {
                color:
                  item.orderStatus === "PENDING"
                    ? "#f39c12"
                    : item.orderStatus === "DELIVERED"
                    ? "#27ae60"
                    : "#e74c3c",
              },
            ]}
          >
            Trạng thái: {item.orderStatus}
          </Text>
        </View>

        <TouchableOpacity onPress={() => handleDelete(item.orderId)}>
          <View style={styles.deleteButton}>
            <Ionicons name="trash-outline" size={20} color="#fff" />
          </View>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <LinearGradient
      colors={["#FF4C4C", "#FF758C"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ flex: 1 }}
    >
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.card}>
          <Text style={styles.header}>📦 Danh sách đơn hàng</Text>

          <FlatList
            data={orders}
            renderItem={renderOrderItem}
            keyExtractor={(item) => item.orderId.toString()}
            ListEmptyComponent={
              <Text style={styles.emptyText}>Không có đơn hàng nào.</Text>
            }
          />
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow: 1, justifyContent: "center", paddingVertical: 25 },
  card: {
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 25,
    padding: 20,
    marginHorizontal: 20,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.15,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 4 },
      },
      android: { elevation: 6 },
    }),
  },
  header: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#FF4C4C",
    textAlign: "center",
    marginBottom: 20,
  },
  orderCard: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 15,
    padding: 15,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#eee",
  },
  orderId: { fontSize: 16, fontWeight: "bold", color: "#333", marginBottom: 4 },
  orderInfo: { color: "#555", fontSize: 15 },
  status: { fontWeight: "700", marginTop: 5 },
  deleteButton: { backgroundColor: "#FF4C4C", padding: 10, borderRadius: 50 },
  emptyText: { textAlign: "center", color: "#777", fontSize: 16, marginVertical: 20 },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
});
