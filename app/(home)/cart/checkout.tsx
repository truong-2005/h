import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  ScrollView,
  Alert,
  TouchableOpacity,
  Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { callApi } from "../../../services/APIService";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";

interface Address {
  street: string;
  buildingName: string;
  city: string;
  state: string;
  country: string;
  pincode: string;
}

interface User {
  firstName: string;
  lastName: string;
  mobileNumber: string;
  email: string;
  address: Address;
}

export default function CheckoutScreen() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const loadUser = async () => {
      try {
        const email = await AsyncStorage.getItem("userEmail");
        if (!email) {
          Alert.alert("Thông báo", "Vui lòng đăng nhập trước khi thanh toán.");
          router.push("/(auth)/login");
          return;
        }

        const response = await callApi(`public/users/email/${email}`, "GET");
        setUser(response.data);
      } catch (error) {
        console.error("Lỗi tải thông tin user:", error);
        Alert.alert("Lỗi", "Không thể tải thông tin người dùng.");
      } finally {
        setLoading(false);
      }
    };
    loadUser();
  }, [router]);

  const handlePayment = async () => {
    router.push("/(home)/cart/payment");
  };

  if (loading) {
    return (
      <LinearGradient colors={["#FF4C4C", "#FF758C"]} style={styles.center}>
        <ActivityIndicator size="large" color="#fff" />
        <Text style={{ color: "#fff", marginTop: 10 }}>Đang tải thông tin...</Text>
      </LinearGradient>
    );
  }

  const address = user?.address;

  return (
    <LinearGradient
      colors={["#FF4C4C", "#FF758C"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ flex: 1 }}
    >
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.card}>
          <Text style={styles.header}>Xác nhận thông tin 🧾</Text>
          <Text style={styles.subHeader}>Kiểm tra thông tin trước khi thanh toán</Text>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>👤 Thông tin người nhận</Text>
            <Text style={styles.label}>
              Họ tên: {user?.firstName} {user?.lastName}
            </Text>
            <Text style={styles.label}>Email: {user?.email}</Text>
            <Text style={styles.label}>SĐT: {user?.mobileNumber}</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>📦 Địa chỉ giao hàng</Text>
            {address ? (
              <View style={styles.addressBox}>
                <Text style={styles.label}>Tòa nhà: {address.buildingName}</Text>
                <Text style={styles.label}>Đường: {address.street}</Text>
                <Text style={styles.label}>Thành phố: {address.city}</Text>
                <Text style={styles.label}>Tỉnh/Bang: {address.state}</Text>
                <Text style={styles.label}>Quốc gia: {address.country}</Text>
                <Text style={styles.label}>Mã bưu chính: {address.pincode}</Text>
              </View>
            ) : (
              <Text style={styles.emptyText}>❌ Chưa cập nhật địa chỉ.</Text>
            )}
          </View>

          <TouchableOpacity activeOpacity={0.85} onPress={handlePayment}>
            <LinearGradient
              colors={["#FF758C", "#FF4C4C"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.button}
            >
              <Text style={styles.buttonText}>Tiến hành thanh toán 💳</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  scrollContainer: { flexGrow: 1, justifyContent: "center", paddingVertical: 30 },
  card: {
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 25,
    padding: 25,
    marginHorizontal: 20,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.15,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 4 },
      },
      android: { elevation: 5 },
    }),
  },
  header: { fontSize: 26, fontWeight: "bold", color: "#FF4C4C", textAlign: "center" },
  subHeader: { textAlign: "center", color: "#555", marginBottom: 25, fontSize: 15 },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 18, fontWeight: "bold", color: "#FF4C4C", marginBottom: 10 },
  label: { fontSize: 16, color: "#333", marginBottom: 6 },
  addressBox: {
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#eee",
    padding: 12,
  },
  button: { marginTop: 10, borderRadius: 12, paddingVertical: 15, alignItems: "center" },
  buttonText: { color: "#fff", fontSize: 18, fontWeight: "bold" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  emptyText: { color: "#777", fontStyle: "italic", marginTop: 5 },
});
