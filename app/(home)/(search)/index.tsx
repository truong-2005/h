import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  ActivityIndicator,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
  Image,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { callApi, GET_IMG } from "../../../services/APIService";

export default function SearchScreen() {
  const [keyword, setKeyword] = useState("");
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  // 🔍 Hàm tìm kiếm
  const handleSearch = async () => {
    const trimmed = keyword.trim();
    if (!trimmed) {
      Alert.alert("Thông báo", "Vui lòng nhập từ khóa tìm kiếm!");
      return;
    }

    setLoading(true);
    try {
      // ✅ Thêm query parameters đúng swagger
      const response = await callApi(
        `public/products/keyword/${encodeURIComponent(trimmed)}?pageNumber=0&pageSize=10&sortBy=productId&sortOrder=asc`,
        "GET"
      );

      // ✅ Kiểm tra dạng trả về
      const data =
        response?.data?.content || // nếu backend trả kiểu Page<Product>
        response?.data || // nếu backend trả list
        [];

      if (Array.isArray(data)) {
        setResults(data);
      } else {
        setResults([]);
      }
    } catch (error) {
      console.error("❌ Lỗi tìm kiếm:", error);
      Alert.alert("Lỗi", "Không tìm thấy sản phẩm hoặc lỗi server.");
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient
      colors={["#FF4C4C", "#FF758C"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={{ flex: 1 }}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <View style={styles.container}>
            <Text style={styles.header}>🔍 Tìm kiếm sản phẩm</Text>
            <Text style={styles.subtitle}>
              Nhập tên sản phẩm bạn muốn tìm bên dưới
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Nhập tên sản phẩm..."
              placeholderTextColor="#aaa"
              value={keyword}
              onChangeText={setKeyword}
              returnKeyType="search"
              onSubmitEditing={handleSearch}
            />

            <TouchableOpacity activeOpacity={0.8} onPress={handleSearch}>
              <LinearGradient
                colors={["#FF758C", "#FF4C4C"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.button}
              >
                <Text style={styles.buttonText}>
                  {loading ? "Đang tìm kiếm..." : "Tìm kiếm"}
                </Text>
              </LinearGradient>
            </TouchableOpacity>

            {loading && (
              <ActivityIndicator
                size="large"
                color="#FF4C4C"
                style={{ marginTop: 20 }}
              />
            )}
                  <FlatList
                    data={results}
                    keyExtractor={(item) =>
                      item.productId?.toString() || Math.random().toString()
                    }
                    renderItem={({ item }) => (
                      <View style={styles.card}>
                        {item.image && (
                          <Image
                            source={{ uri: GET_IMG("public/products", item.image) }}
                            style={styles.image}
                          />
                        )}
                        <View style={{ flex: 1 }}>
                          <Text style={styles.itemTitle}>{item.productName}</Text>
                          <Text style={styles.itemPrice}>
                            {(item.specialPrice ?? item.price ?? 0).toLocaleString("vi-VN")}₫
                          </Text>
                        </View>
                      </View>
                    )}
                    // ✅ Không còn false, chỉ trả về element hoặc null
                    ListEmptyComponent={
                      loading ? null : (
                        <Text style={styles.emptyText}>
                          {keyword
                            ? "Không tìm thấy sản phẩm nào."
                            : "Nhập từ khóa để bắt đầu tìm kiếm."}
                        </Text>
                      )
                    }
                  />

          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  scrollContainer: { flexGrow: 1, justifyContent: "center" },
  container: {
    flex: 1,
    backgroundColor: "rgba(255,255,255,0.95)",
    margin: 20,
    borderRadius: 25,
    padding: 20,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.1,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 4 },
      },
      android: { elevation: 5 },
    }),
  },
  header: { fontSize: 28, fontWeight: "bold", color: "#FF4C4C", textAlign: "center" },
  subtitle: { fontSize: 15, color: "#555", textAlign: "center", marginBottom: 20 },
  input: {
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#ddd",
    paddingVertical: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    marginBottom: 15,
  },
  button: {
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    marginBottom: 20,
  },
  buttonText: { color: "#fff", fontSize: 17, fontWeight: "bold" },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: "#eee",
  },
  image: { width: 60, height: 60, borderRadius: 8, marginRight: 10 },
  itemTitle: { fontSize: 16, fontWeight: "600", color: "#333" },
  itemPrice: { color: "#FF4C4C", fontWeight: "bold", marginTop: 4 },
  emptyText: { textAlign: "center", color: "#999", fontSize: 15, marginTop: 20 },
});
