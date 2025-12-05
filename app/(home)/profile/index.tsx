import React, { useState } from "react";
import {
  View,
  Text,
  ActivityIndicator,
  StyleSheet,
  ScrollView,
  Image,
  TouchableOpacity,
  Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { callApi } from "../../../services/APIService";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

interface Address {
  addressId: number;
  street: string;
  buildingName: string;
  city: string;
  state: string;
  country: string;
  pincode: string;
}
interface User {
  userId: number;
  firstName: string;
  lastName: string;
  mobileNumber: string;
  email: string;
  address: Address;
}

export default function ProfileScreen() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useFocusEffect(
    React.useCallback(() => {
      const loadUser = async () => {
        setLoading(true);
        try {
          const email = await AsyncStorage.getItem("userEmail");
          if (!email) throw new Error("Không tìm thấy email");
          const response = await callApi(`public/users/email/${email}`, "GET");
          setUser(response.data);
        } catch (error) {
          console.error("Lỗi tải thông tin user:", error);
          setUser(null);
        } finally {
          setLoading(false);
        }
      };
      loadUser();
    }, [])
  );

  const handleLogout = async () => {
    await AsyncStorage.clear();
    router.replace("/(auth)/login");
  };

  if (loading) {
    return (
      <LinearGradient colors={["#FF4C4C", "#FF758C"]} style={styles.center}>
        <ActivityIndicator size="large" color="#fff" />
        <Text style={{ color: "#fff", marginTop: 10 }}>Đang tải thông tin...</Text>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={["#FF4C4C", "#FF758C"]} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.card}>
          {!user ? (
            <View style={styles.profileHeader}>
              <Text style={styles.errorText}>
                Vui lòng đăng nhập lại để xem thông tin.
              </Text>
            </View>
          ) : (
            <View style={styles.profileHeader}>
              <Image
                style={styles.avatar}
                source={{
                  uri:
                    "https://cdn-icons-png.flaticon.com/512/219/219969.png",
                }}
              />
              <View style={styles.profileInfo}>
                <Text style={styles.profileName}>
                  {user.firstName} {user.lastName}
                </Text>
                <Text style={styles.profileSubtext}>{user.email}</Text>
                <Text style={styles.profileSubtext}>{user.mobileNumber}</Text>
              </View>
            </View>
          )}

          {user && (
            <View style={styles.infoBox}>
              <Text style={styles.sectionTitle}>🏠 Địa chỉ</Text>
              <Text style={styles.infoText}>
                {user.address.buildingName}, {user.address.street}
              </Text>
              <Text style={styles.infoText}>
                {user.address.city}, {user.address.state}
              </Text>
              <Text style={styles.infoText}>
                {user.address.country} - {user.address.pincode}
              </Text>
            </View>
          )}

          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={20} color="#fff" />
            <Text style={styles.logoutButtonText}>ĐĂNG XUẤT</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

// 💅 STYLE CHUẨN FIGMA
const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 25,
  },
  card: {
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 25,
    padding: 25,
    width: "90%",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.15,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 4 },
      },
      android: { elevation: 6 },
    }),
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  profileHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    borderBottomWidth: 1,
    borderColor: "#eee",
    paddingBottom: 15,
  },
  avatar: {
    width: 70,
    height: 70,
    borderRadius: 35,
    borderWidth: 2,
    borderColor: "#FF4C4C",
  },
  profileInfo: {
    flex: 1,
    marginLeft: 15,
  },
  profileName: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#333",
  },
  profileSubtext: {
    fontSize: 15,
    color: "#777",
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#FF4C4C",
    marginBottom: 8,
  },
  infoBox: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#eee",
    marginBottom: 20,
  },
  infoText: {
    fontSize: 15,
    color: "#444",
    marginBottom: 4,
  },
  logoutButton: {
    backgroundColor: "#FF4C4C",
    paddingVertical: 14,
    borderRadius: 30,
    alignItems: "center",
    flexDirection: "row",
    justifyContent: "center",
  },
  logoutButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "bold",
    marginLeft: 8,
  },
  errorText: {
    color: "#FF4C4C",
    fontWeight: "bold",
    fontSize: 16,
    textAlign: "center",
  },
});
