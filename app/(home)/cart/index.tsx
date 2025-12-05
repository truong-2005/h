import React, { useState } from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  Image,
  TouchableOpacity,
  Alert,
  Platform,
  Animated,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter, useFocusEffect } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { callApi, GET_IMG } from "../../../services/APIService";

declare const window: any;
declare global {
  interface Window {
    confirm: (message?: string) => boolean;
  }
}

interface Product {
  productId: number;
  productName: string;
  image: string;
  price: number;
  specialPrice?: number;
  cartQuantity?: number;
}

interface Cart {
  products: Product[];
  totalPrice: number;
}

export default function CartScreen() {
  const [cart, setCart] = useState<Cart>({ products: [], totalPrice: 0 });
  const [loading, setLoading] = useState(true);
  const [popupText, setPopupText] = useState<string | null>(null);
  const fadeAnim = useState(new Animated.Value(0))[0]; // hiệu ứng fade
  const router = useRouter();

  // ✅ Hiện popup mờ 2 giây rồi ẩn
  const showPopup = (message: string) => {
    setPopupText(message);
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start(() => {
      setTimeout(() => {
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 500,
          useNativeDriver: true,
        }).start(() => setPopupText(null));
      }, 1500);
    });
  };

  // ✅ Load giỏ hàng từ backend
  const loadCart = async () => {
    setLoading(true);
    try {
      const email = await AsyncStorage.getItem("userEmail");
      const cartId = await AsyncStorage.getItem("cartId");
      if (!email || !cartId) return;

      const response = await callApi(`public/users/${email}/carts/${cartId}`, "GET");
      const items: Product[] = response.data?.products || [];

      const total = items.reduce(
        (sum, p) =>
          sum +
          (p.cartQuantity && p.cartQuantity > 0 ? p.cartQuantity : 1) *
            (p.specialPrice ?? p.price ?? 0),
        0
      );

      await AsyncStorage.setItem("cartTotal", total.toString());
      setCart({ products: [...items], totalPrice: total });
    } catch (err) {
      console.error("❌ Lỗi tải giỏ hàng:", err);
      setCart({ products: [], totalPrice: 0 });
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      loadCart();
    }, [])
  );

  // ✅ Xóa sản phẩm
  const handleDelete = async (productId: number) => {
    const cartId = await AsyncStorage.getItem("cartId");
    if (!cartId) {
      Alert.alert("Lỗi", "Không tìm thấy giỏ hàng!");
      return;
    }

    let confirmDelete = false;
    if (Platform.OS === "web") {
      confirmDelete = window.confirm("Bạn có chắc muốn xoá sản phẩm này?");
    } else {
      confirmDelete = await new Promise((resolve) => {
        Alert.alert("Xác nhận", "Bạn có chắc muốn xoá sản phẩm này?", [
          { text: "Hủy", style: "cancel", onPress: () => resolve(false) },
          { text: "Xoá", style: "destructive", onPress: () => resolve(true) },
        ]);
      });
    }

    if (!confirmDelete) return;

    try {
      await callApi(`public/carts/${cartId}/product/${productId}`, "DELETE");

      setCart((prev) => {
        const updatedProducts = prev.products.filter((p) => p.productId !== productId);
        const newTotal = updatedProducts.reduce(
          (sum, p) =>
            sum +
            (p.cartQuantity && p.cartQuantity > 0 ? p.cartQuantity : 1) *
              (p.specialPrice ?? p.price ?? 0),
          0
        );
        AsyncStorage.setItem("cartTotal", newTotal.toString());
        return { products: updatedProducts, totalPrice: newTotal };
      });

      showPopup("🗑️ Đã xoá sản phẩm!");
    } catch (error) {
      console.error("❌ DELETE error:", error);
      Alert.alert("Lỗi", "Không thể xoá sản phẩm khỏi server!");
    }
  };

  // ✅ Tăng / Giảm số lượng sản phẩm (giới hạn 1 - 100)
  const updateQuantity = async (productId: number, newQty: number) => {
    if (newQty < 1) newQty = 1;
    if (newQty > 100) {
      showPopup("⚠️ Số lượng tối đa là 100!");
      newQty = 100;
    }

    const cartId = await AsyncStorage.getItem("cartId");
    if (!cartId) {
      Alert.alert("Lỗi", "Không tìm thấy giỏ hàng!");
      return;
    }

    try {
      await callApi(
        `public/carts/${cartId}/products/${productId}/quantity/${newQty}`,
        "PUT"
      );

      setCart((prev) => {
        const updatedProducts = prev.products.map((p) =>
          p.productId === productId ? { ...p, cartQuantity: newQty } : { ...p }
        );

        const newTotal = updatedProducts.reduce(
          (sum, p) =>
            sum +
            (p.cartQuantity && p.cartQuantity > 0 ? p.cartQuantity : 1) *
              (p.specialPrice ?? p.price ?? 0),
          0
        );

        AsyncStorage.setItem("cartTotal", newTotal.toString());
        return { products: updatedProducts, totalPrice: newTotal };
      });

      showPopup("✅ Đã cập nhật số lượng!");
    } catch (error) {
      console.error("❌ Update quantity error:", error);
      Alert.alert("Lỗi", "Không thể cập nhật số lượng sản phẩm!");
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text>Đang tải giỏ hàng...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.header}>🛒 Giỏ hàng của bạn</Text>

      <FlatList
        data={cart.products}
        keyExtractor={(item) => item.productId.toString()}
        renderItem={({ item }) => (
          <View style={styles.item}>
            <Image
              source={{ uri: GET_IMG("public/products", item.image) }}
              style={styles.image}
            />
            <View style={styles.details}>
              <Text style={styles.name}>{item.productName}</Text>
              <Text style={styles.price}>
                {(item.specialPrice ?? item.price)?.toLocaleString("vi-VN")}₫
              </Text>

              <View style={styles.qtyRow}>
                <TouchableOpacity
                  onPress={() =>
                    updateQuantity(item.productId, (item.cartQuantity ?? 1) - 1)
                  }
                  style={styles.qtyBtn}
                >
                  <Text style={styles.qtyText}>−</Text>
                </TouchableOpacity>
                <Text style={styles.qtyCount}>{item.cartQuantity ?? 1}</Text>
                <TouchableOpacity
                  onPress={() =>
                    updateQuantity(item.productId, (item.cartQuantity ?? 1) + 1)
                  }
                  style={styles.qtyBtn}
                >
                  <Text style={styles.qtyText}>+</Text>
                </TouchableOpacity>
              </View>
            </View>

            <TouchableOpacity onPress={() => handleDelete(item.productId)}>
              <Ionicons name="trash-outline" size={24} color="#E57373" />
            </TouchableOpacity>
          </View>
        )}
        ListEmptyComponent={
          <Text style={{ textAlign: "center", marginTop: 20 }}>
            Giỏ hàng trống.
          </Text>
        }
      />

      <Text style={styles.total}>
        Tổng tiền: {cart.totalPrice.toLocaleString("vi-VN")}₫
      </Text>

      <TouchableOpacity
        style={styles.checkoutBtn}
        onPress={() => router.push("/(home)/cart/checkout")}
        disabled={cart.products.length === 0}
      >
        <Text style={styles.checkoutText}>Tiến hành thanh toán</Text>
      </TouchableOpacity>

      {/* ✅ Popup hiển thị thông báo */}
      {popupText && (
        <Animated.View style={[styles.popup, { opacity: fadeAnim }]}>
          <Text style={styles.popupText}>{popupText}</Text>
        </Animated.View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 10, backgroundColor: "#fff" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  header: { fontSize: 24, fontWeight: "bold", marginBottom: 10 },
  item: {
    flexDirection: "row",
    alignItems: "center",
    borderBottomWidth: 1,
    borderColor: "#eee",
    paddingVertical: 10,
  },
  image: { width: 60, height: 60, borderRadius: 8, marginRight: 10 },
  details: { flex: 1 },
  name: { fontSize: 16, fontWeight: "bold" },
  price: { color: "#E57373", marginTop: 4 },
  qtyRow: { flexDirection: "row", alignItems: "center", marginTop: 8 },
  qtyBtn: {
    width: 28,
    height: 28,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 6,
    alignItems: "center",
    justifyContent: "center",
    marginHorizontal: 5,
  },
  qtyText: { fontSize: 18 },
  qtyCount: { fontSize: 16, minWidth: 25, textAlign: "center" },
  total: {
    fontSize: 18,
    fontWeight: "bold",
    textAlign: "right",
    marginVertical: 10,
  },
  checkoutBtn: {
    backgroundColor: "#E57373",
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: "center",
  },
  checkoutText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
  popup: {
    position: "absolute",
    bottom: 100,
    alignSelf: "center",
    backgroundColor: "rgba(0,0,0,0.8)",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  popupText: { color: "#fff", fontWeight: "bold", fontSize: 15 },
});
