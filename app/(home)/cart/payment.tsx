import { AntDesign, Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Linking from "expo-linking";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { callApi } from "../../../services/APIService";
import { buildVNPayUrl } from "../../utils/vnpay";

const API_URL = "http://10.17.6.150:8080/api"; // địa chỉ backend của bạn
const VNP_TMNCODE = "2K85OUA7"; // lấy từ email sandbox
const VNP_SECRET = "M6FTLTSIH5L5P83RLRZGFVXDDSNZDEQ2"; // lấy từ email sandbox

// ✅ Kiểu dữ liệu
interface Product {
  productId: number;
  productName: string;
  image: string;
  quantity: number;
  price: number;
  specialPrice?: number;
}

interface Cart {
  cartId: number;
  products: Product[];
  totalPrice?: number;
}

export default function PaymentScreen() {
  const [cart, setCart] = useState<Cart | null>(null);
  const [loading, setLoading] = useState(false);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const router = useRouter();

  // ✅ Tải giỏ hàng
  const loadCart = async () => {
    try {
      setLoading(true);
      const email = await AsyncStorage.getItem("userEmail");
      const cartId = await AsyncStorage.getItem("cartId");

      if (!email || !cartId) {
        Alert.alert("Lỗi", "Không tìm thấy thông tin người dùng hoặc giỏ hàng.");
        return;
      }

      const res = await callApi(`public/users/${email}/carts/${cartId}`, "GET");
      const data = res.data as Cart;

      if (!data || !data.products || data.products.length === 0) {
        setCart({ cartId: Number(cartId), products: [] });
        return;
      }

      const fixedProducts = data.products.map((p: Product) => ({
        ...p,
        quantity: p.quantity || 1,
        image: p.image?.startsWith("http")
          ? p.image
          : `${API_URL}/public/products/image/${p.image}`,
      }));

      setCart({ ...data, products: fixedProducts });
    } catch (err) {
      console.error("❌ Lỗi tải giỏ hàng:", err);
      Alert.alert("Lỗi", "Không tải được giỏ hàng.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCart();
  }, []);

  // ✅ Cập nhật số lượng
  const updateQuantity = async (productId: number, newQty: number) => {
    if (!cart) return;
    if (newQty <= 0) return removeItem(productId);

    try {
      setLoading(true);
      await callApi(
        `public/carts/${cart.cartId}/products/${productId}/quantity/${newQty}`,
        "PUT"
      );
      await loadCart();
    } catch (err) {
      console.error("❌ Lỗi update quantity:", err);
      Alert.alert("Lỗi", "Không cập nhật được số lượng sản phẩm.");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Xóa sản phẩm
  const removeItem = async (productId: number) => {
    if (!cart) return;
    try {
      setLoading(true);
      await callApi(`public/carts/${cart.cartId}/product/${productId}`, "DELETE");
      await loadCart();
    } catch (err) {
      console.error("❌ Lỗi xoá sản phẩm:", err);
      Alert.alert("Lỗi", "Không xoá được sản phẩm.");
    } finally {
      setLoading(false);
    }
  };

  // ✅ Thanh toán VNPay
  const handlePayment = async () => {
    if (!cart?.products?.length) return Alert.alert("Giỏ hàng trống");

    const totalPrice = cart.products.reduce(
      (sum, p) => sum + (p.specialPrice ?? p.price) * p.quantity,
      0
    );

    await AsyncStorage.setItem("cartTotal", totalPrice.toString());
    await AsyncStorage.setItem("cartId", cart.cartId.toString());

    // ⚠️ Return URL phải là http:// hoặc https://, không dùng exp://
 const vnpUrl = buildVNPayUrl({
  amount: totalPrice,
  tmnCode: "2K85OUA7", // lấy đúng từ merchant portal
  secret: "M6FTLTSIH5L5P83RLRZGFVXDDSNZDEQ2", // đúng từ portal
  returnUrl: "http://localhost:3000/payment-success", // KHÔNG encode
});

    console.log("💳 Mở VNPay URL:", vnpUrl);
    Linking.openURL(vnpUrl);
  };

  return (
    <View style={styles.container}>
      {loading ? (
        <ActivityIndicator size="large" color="#FF4C4C" style={{ marginTop: 50 }} />
      ) : (
        <ScrollView contentContainerStyle={styles.scrollArea}>
          {cart?.products?.length ? (
            cart.products.map((item, index) => (
              <View key={index} style={styles.card}>
                <Image source={{ uri: item.image }} style={styles.image} />
                <View style={styles.info}>
                  <Text style={styles.name}>{item.productName}</Text>
                  <Text style={styles.price}>
                    {(item.specialPrice ?? item.price).toLocaleString("vi-VN")}₫
                  </Text>
                  <View style={styles.qtyWrap}>
                    <TouchableOpacity
                      style={styles.qtyBtn}
                      onPress={() => updateQuantity(item.productId, item.quantity - 1)}
                    >
                      <AntDesign name="minus" size={18} color="#FF4C4C" />
                    </TouchableOpacity>
                    <Text style={styles.qtyText}>{item.quantity}</Text>
                    <TouchableOpacity
                      style={styles.qtyBtn}
                      onPress={() => updateQuantity(item.productId, item.quantity + 1)}
                    >
                      <AntDesign name="plus" size={18} color="#FF4C4C" />
                    </TouchableOpacity>
                  </View>
                  <TouchableOpacity
                    style={styles.removeBtn}
                    onPress={() => removeItem(item.productId)}
                  >
                    <Text style={styles.removeText}>Xóa</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
          ) : (
            <View style={styles.emptyContainer}>
              <Ionicons name="cart-outline" size={64} color="#FF4C4C" />
              <Text style={styles.emptyText}>Giỏ hàng trống</Text>
            </View>
          )}
        </ScrollView>
      )}

      {cart?.products?.length ? (
        <View style={styles.footer}>
          <View style={styles.totalRow}>
            <Text style={styles.totalLabel}>Tổng cộng</Text>
            <Text style={styles.totalPrice}>
              {cart.products
                .reduce((sum, p) => sum + (p.specialPrice ?? p.price) * p.quantity, 0)
                .toLocaleString("vi-VN")}
              ₫
            </Text>
          </View>
          <TouchableOpacity style={styles.payButton} onPress={handlePayment}>
            <Text style={styles.payButtonText}>Thanh Toán</Text>
          </TouchableOpacity>
        </View>
      ) : null}
    </View>
  );
}

// 🎨 Style
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  scrollArea: { padding: 16 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: "#FFE6E6",
    shadowColor: "#000",
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 3,
  },
  image: { width: 85, height: 85, borderRadius: 14, backgroundColor: "#FFF0F0" },
  info: { flex: 1, marginLeft: 12 },
  name: { fontSize: 16, fontWeight: "600", color: "#222" },
  price: { fontSize: 16, fontWeight: "700", color: "#FF4C4C", marginTop: 4 },
  qtyWrap: { flexDirection: "row", alignItems: "center", marginTop: 8 },
  qtyBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: "#FFEDED",
    alignItems: "center",
    justifyContent: "center",
  },
  qtyText: { marginHorizontal: 10, fontSize: 15, fontWeight: "700", color: "#444" },
  removeBtn: {
    marginTop: 8,
    backgroundColor: "#FF4C4C",
    borderRadius: 20,
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  removeText: { color: "#fff", fontWeight: "600", fontSize: 14 },
  footer: {
    backgroundColor: "#fff",
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: "#FFE6E6",
    elevation: 5,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  totalLabel: { fontSize: 16, fontWeight: "600", color: "#555" },
  totalPrice: { fontSize: 20, fontWeight: "800", color: "#FF4C4C" },
  payButton: {
    backgroundColor: "#FF4C4C",
    paddingVertical: 14,
    borderRadius: 30,
    alignItems: "center",
  },
  payButtonText: { color: "#fff", fontSize: 17, fontWeight: "700" },
  emptyContainer: { flex: 1, justifyContent: "center", alignItems: "center", padding: 20 },
  emptyText: { fontSize: 18, color: "#999", fontWeight: "600", textAlign: "center" },
});
