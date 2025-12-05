import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { GET_ALL, GET_IMG } from "../../services/APIService";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";

export default function HomeScreen() {
  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const loadProducts = async () => {
      try {
        const response = await GET_ALL("public/products");
        if (response.data && Array.isArray(response.data.content)) {
          setProducts(response.data.content.slice(0, 6));
        } else if (Array.isArray(response.data)) {
          setProducts(response.data.slice(0, 6));
        } else {
          setProducts([]);
        }
      } catch (error) {
        console.error("Lỗi tải sản phẩm nổi bật:", error);
      } finally {
        setLoading(false);
      }
    };
    loadProducts();
  }, []);

  const renderProduct = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() => router.push(`/(home)/detail/${item.productId}`)}
    >
      <Image
        source={{ uri: GET_IMG("public/products", item.image) }}
        style={styles.image}
        resizeMode="cover"
      />
      <Text style={styles.name} numberOfLines={1}>
        {item.productName}
      </Text>
      <Text style={styles.price}>
        {item.price?.toLocaleString("vi-VN")}₫
      </Text>
    </TouchableOpacity>
  );

  return (
    <LinearGradient colors={["#FF4C4C", "#FF758C"]} style={{ flex: 1 }}>
      <ScrollView contentContainerStyle={styles.container}>
        {/* 🌟 Header */}
        <View style={styles.headerContainer}>
          <Text style={styles.header}>Shopper’s Guide</Text>
          <Ionicons name="sparkles-outline" size={26} color="#fff" />
        </View>

        {/* 🔍 Thanh tìm kiếm */}
        <TouchableOpacity
          style={styles.searchContainer}
          onPress={() => router.push("/(home)/(search)")}
        >
          <Ionicons name="search" size={20} color="#888" />
          <Text style={styles.searchText}>Tìm kiếm sản phẩm...</Text>
        </TouchableOpacity>

        {/* ✨ Sản phẩm nổi bật */}
        <View style={styles.productSection}>
          <Text style={styles.subHeader}>✨ Sản phẩm nổi bật</Text>

          {loading ? (
            <ActivityIndicator size="large" color="#FF4C4C" />
          ) : (
            <FlatList
              data={products}
              renderItem={renderProduct}
              keyExtractor={(item) => item.productId.toString()}
              numColumns={2}
              scrollEnabled={false}
              ListEmptyComponent={
                <Text style={styles.emptyText}>Không có sản phẩm nào.</Text>
              }
            />
          )}
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    alignItems: "center",
    paddingVertical: 25,
    paddingHorizontal: 10,
  },
  headerContainer: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    width: "90%",
    marginBottom: 15,
  },
  header: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#fff",
    textShadowColor: "rgba(0,0,0,0.2)",
    textShadowOffset: { width: 1, height: 2 },
    textShadowRadius: 4,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 15,
    width: "90%",
    paddingHorizontal: 15,
    paddingVertical: 12,
    marginBottom: 20,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.15,
        shadowRadius: 6,
        shadowOffset: { width: 0, height: 3 },
      },
      android: { elevation: 4 },
    }),
  },
  searchText: {
    marginLeft: 10,
    color: "#999",
    fontSize: 16,
  },
  productSection: {
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 25,
    padding: 20,
    width: "92%",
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
  subHeader: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FF4C4C",
    marginBottom: 15,
  },
  card: {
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
      android: { elevation: 3 },
    }),
  },
  image: {
    width: 140,
    height: 140,
    borderRadius: 15,
  },
  name: {
    fontSize: 15,
    fontWeight: "600",
    marginTop: 8,
    color: "#333",
  },
  price: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#FF4C4C",
    marginVertical: 4,
  },
  emptyText: {
    textAlign: "center",
    marginTop: 20,
    color: "#777",
  },
});
