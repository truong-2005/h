import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
  Alert,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useLocalSearchParams } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { callApi, GET_IMG } from "../../../services/APIService";

interface Product {
  productId: number;
  productName: string;
  image: string;
  description: string;
  price: number;
  specialPrice?: number;
  quantity: number;
}

export default function ProductDetail() {
  const { id } = useLocalSearchParams(); // lấy id từ route
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        const res = await callApi(`public/products/${id}`, "GET");
        setProduct(res.data);
      } catch (error) {
        console.error("❌ Lỗi tải sản phẩm:", error);
        Alert.alert("Lỗi", "Không thể tải thông tin sản phẩm!");
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const addToCart = async () => {
    try {
      const cartId = await AsyncStorage.getItem("cartId");
      if (!cartId) {
        Alert.alert("Lỗi", "Không tìm thấy giỏ hàng!");
        return;
      }

      // kiểm tra sản phẩm đã có chưa
      const cartRes = await callApi(`public/carts/${cartId}`, "GET");
      const exists = cartRes.data?.products?.find(
        (p: any) => p.productId === product?.productId
      );

      if (exists) {
        // 🔁 đã có -> tăng số lượng
        const newQty = (exists.cartQuantity ?? 1) + 1;
        await callApi(
          `public/carts/${cartId}/products/${product?.productId}/quantity/${newQty}`,
          "PUT"
        );
        Alert.alert("Cập nhật", "Đã tăng số lượng trong giỏ hàng!");
      } else {
        // 🆕 chưa có -> thêm mới
        await callApi(
          `public/carts/${cartId}/products/${product?.productId}/quantity/1`,
          "POST"
        );
        Alert.alert("Thành công", "Đã thêm sản phẩm vào giỏ hàng!");
      }
    } catch (error: any) {
      console.error("❌ Lỗi thêm vào giỏ hàng:", error);
      Alert.alert("Lỗi", "Không thể thêm sản phẩm vào giỏ hàng!");
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#FF4C4C" />
        <Text>Đang tải sản phẩm...</Text>
      </View>
    );
  }

  if (!product) {
    return (
      <View style={styles.center}>
        <Text>Không tìm thấy sản phẩm!</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Image
        source={{ uri: GET_IMG("public/products", product.image) }}
        style={styles.image}
      />
      <View style={styles.infoBox}>
        <Text style={styles.name}>{product.productName}</Text>
        <Text style={styles.price}>
          Giá:{" "}
          <Text style={styles.highlight}>
            {(product.specialPrice ?? product.price).toLocaleString("vi-VN")}₫
          </Text>
        </Text>
        {product.specialPrice && (
          <Text style={styles.oldPrice}>
            Giá gốc: {product.price.toLocaleString("vi-VN")}₫
          </Text>
        )}
        <Text style={styles.desc}>{product.description}</Text>

        <TouchableOpacity activeOpacity={0.85} onPress={addToCart}>
          <LinearGradient
            colors={["#FF758C", "#FF4C4C"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.btn}
          >
            <Text style={styles.btnText}>🛒 Thêm vào giỏ hàng</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  image: { width: "100%", height: 300, resizeMode: "contain" },
  infoBox: { padding: 20 },
  name: { fontSize: 22, fontWeight: "bold", color: "#222" },
  price: { fontSize: 18, marginTop: 8 },
  highlight: { color: "#FF4C4C", fontWeight: "bold" },
  oldPrice: {
    textDecorationLine: "line-through",
    color: "#888",
    marginTop: 4,
  },
  desc: { marginVertical: 15, fontSize: 15, color: "#555" },
  btn: {
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    marginTop: 10,
  },
  btnText: {
    color: "#fff",
    fontSize: 17,
    fontWeight: "bold",
  },
});
