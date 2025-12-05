import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  Alert,
  Platform,
  ScrollView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { GET_ALL, callApi, GET_IMG } from "../../../services/APIService";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function ProductsScreen() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [cartId, setCartId] = useState<number | null>(null);
  const [userEmail, setUserEmail] = useState<string | null>(null);

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const response = await GET_ALL("public/products");
        if (response.data && Array.isArray(response.data.content)) {
          setProducts(response.data.content);
        } else if (Array.isArray(response.data)) {
          setProducts(response.data);
        } else {
          setProducts([]);
        }
      } catch (error) {
        console.error("❌ Lỗi tải sản phẩm:", error);
      } finally {
        setLoading(false);
      }
    };
    loadProducts();
  }, []);

  useEffect(() => {
    const loadUser = async () => {
      try {
        const email = await AsyncStorage.getItem("userEmail");
        const cart = await AsyncStorage.getItem("cartId");
        if (email) setUserEmail(email);
        if (cart) setCartId(Number(cart));
      } catch (e) {
        console.error("❌ Không thể lấy thông tin user:", e);
      }
    };
    loadUser();
  }, []);

  const addToCart = async (productId: number) => {
    if (!userEmail || !cartId) {
      Alert.alert("Thông báo", "Vui lòng đăng nhập để thêm vào giỏ hàng!");
      return;
    }

    try {
      await callApi(
        `public/carts/${cartId}/products/${productId}/quantity/1`,
        "POST"
      );
      Alert.alert("✅ Thành công", "Đã thêm vào giỏ hàng!");
    } catch (error) {
      console.error("❌ Lỗi thêm vào giỏ:", error);
      Alert.alert("❌ Thất bại", "Không thể thêm sản phẩm vào giỏ hàng!");
    }
  };

  if (loading) {
    return (
      <LinearGradient colors={["#FF4C4C", "#FF758C"]} style={styles.center}>
        <ActivityIndicator size="large" color="#fff" />
        <Text style={{ color: "#fff", marginTop: 10 }}>Đang tải sản phẩm...</Text>
      </LinearGradient>
    );
  }

  return (
    <LinearGradient colors={["#FF4C4C", "#FF758C"]} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.card}>
          <Text style={styles.header}>🛍 Danh sách sản phẩm</Text>

          <FlatList
            data={products}
            keyExtractor={(item) => item.productId.toString()}
            numColumns={2}
            renderItem={({ item }) => (
              <View style={styles.itemCard}>
                <Image
                  source={{ uri: GET_IMG("public/products", item.image) }}
                  style={styles.image}
                />
                <Text style={styles.name} numberOfLines={1}>
                  {item.productName}
                </Text>
                <Text style={styles.price}>
                  {item.price?.toLocaleString("vi-VN")}₫
                </Text>

                <TouchableOpacity
                  style={styles.cartBtn}
                  onPress={() => addToCart(item.productId)}
                >
                  <Ionicons name="cart-outline" size={18} color="#fff" />
                  <Text style={styles.cartText}>Thêm</Text>
                </TouchableOpacity>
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

// 💅 STYLE CHUẨN FIGMA
const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 20,
  },
  card: {
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 25,
    padding: 20,
    width: "92%",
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
  header: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#FF4C4C",
    textAlign: "center",
    marginBottom: 20,
  },
  itemCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 20,
    margin: 8,
    padding: 10,
    alignItems: "center",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.1,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 3 },
      },
      android: { elevation: 4 },
    }),
  },
  image: {
    width: 140,
    height: 140,
    borderRadius: 15,
    resizeMode: "cover",
  },
  name: {
    fontSize: 16,
    fontWeight: "600",
    marginTop: 8,
    color: "#333",
    textAlign: "center",
  },
  price: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#FF4C4C",
    marginVertical: 4,
  },
  cartBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FF4C4C",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
    marginTop: 5,
  },
  cartText: {
    color: "#fff",
    marginLeft: 6,
    fontWeight: "bold",
    fontSize: 15,
  },
  emptyText: {
    textAlign: "center",
    color: "#777",
    marginTop: 20,
    fontSize: 16,
  },
});
