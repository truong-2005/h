import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  ActivityIndicator,
  StyleSheet,
  ScrollView,
  Alert,
  TouchableOpacity,
  Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams, useRouter } from "expo-router";
import { GET_ID, GET_IMG, callApi } from "../../../services/APIService";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Ionicons } from "@expo/vector-icons";

export default function DetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      const loadProduct = async () => {
        setLoading(true);
        try {
          const response = await GET_ID("public/products", id as string);
          if (response?.data) {
            setProduct(response.data);
          } else {
            throw new Error("Không tìm thấy sản phẩm");
          }
        } catch (error: any) {
          console.error("Lỗi tải chi tiết sản phẩm:", error);
          Alert.alert("Lỗi", error.message || "Không thể tải thông tin sản phẩm!");
        } finally {
          setLoading(false);
        }
      };
      loadProduct();
    }
  }, [id]);

  const addToCart = async () => {
    try {
      const email = await AsyncStorage.getItem("userEmail");
      const cartId = await AsyncStorage.getItem("cartId");

      if (!email || !cartId) {
        Alert.alert("Thông báo", "Vui lòng đăng nhập để thêm vào giỏ hàng!");
        router.push("/(auth)/login");
        return;
      }

      const endpoint = `public/carts/${cartId}/products/${id}/quantity/1`;
      const response = await callApi(endpoint, "POST");

      if (response?.status === 200 || response?.status === 201) {
        Alert.alert("✅ Thành công", "Sản phẩm đã được thêm vào giỏ hàng!");
        router.push("/(home)/cart");
      } else {
        Alert.alert("⚠️ Thất bại", "Không thể thêm sản phẩm vào giỏ hàng.");
      }
    } catch (error: any) {
      console.error("❌ Lỗi thêm vào giỏ:", error.message || error);
      Alert.alert("❌ Lỗi", "Không thể thêm sản phẩm. Vui lòng thử lại sau.");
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

  if (!product) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Không tìm thấy sản phẩm</Text>
        <TouchableOpacity
          style={[styles.cartBtn, { backgroundColor: "#FF4C4C" }]}
          onPress={() => router.back()}
        >
          <Ionicons name="arrow-back" size={22} color="#fff" />
          <Text style={styles.cartText}>Quay lại</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <LinearGradient colors={["#FF4C4C", "#FF758C"]} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.card}>
          <Image
            source={{ uri: GET_IMG("public/products", product.image) }}
            style={styles.image}
          />

          <View style={styles.infoContainer}>
            <Text style={styles.name}>{product.productName}</Text>
            <Text style={styles.price}>
              {(product.specialPrice ?? product.price)?.toLocaleString("vi-VN")}₫
            </Text>
            <Text style={styles.description}>{product.description}</Text>

            <TouchableOpacity onPress={addToCart} activeOpacity={0.85}>
              <LinearGradient
                colors={["#FF758C", "#FF4C4C"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.cartBtn}
              >
                <Ionicons name="cart-outline" size={22} color="#fff" />
                <Text style={styles.cartText}>Thêm vào giỏ hàng</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 20,
  },
  card: {
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 25,
    overflow: "hidden",
    width: "90%",
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.15,
        shadowRadius: 10,
        shadowOffset: { width: 0, height: 4 },
      },
      android: {
        elevation: 6,
      },
    }),
  },
  image: {
    width: "100%",
    height: 320,
    resizeMode: "cover",
    borderTopLeftRadius: 25,
    borderTopRightRadius: 25,
  },
  infoContainer: {
    padding: 20,
  },
  name: {
    fontSize: 24,
    fontWeight: "700",
    color: "#333",
    marginBottom: 10,
    textAlign: "center",
  },
  price: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#FF4C4C",
    textAlign: "center",
    marginBottom: 15,
  },
  description: {
    fontSize: 16,
    color: "#555",
    lineHeight: 24,
    textAlign: "justify",
    marginBottom: 20,
  },
  cartBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 15,
    borderRadius: 15,
  },
  cartText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
    marginLeft: 10,
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    color: "red",
    fontSize: 18,
    marginBottom: 15,
  },
});
