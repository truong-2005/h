import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { GET_PUBLIC } from "../../services/APIService";

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  // 🧠 Hàm gửi yêu cầu quên mật khẩu
  const handleForgotPassword = async () => {
    if (!email) {
      Alert.alert("Lỗi", "Vui lòng nhập email của bạn!");
      return;
    }

    setLoading(true);
    try {
      // ✅ Gọi API kiểm tra xem email có tồn tại không
      const response = await GET_PUBLIC(`public/users/email/${email}`);
      if (response.data) {
        Alert.alert(
          "Thành công",
          "Tài khoản tồn tại. Vui lòng liên hệ quản trị hoặc kiểm tra email để đặt lại mật khẩu!"
        );
        router.replace("/(auth)/login");
      } else {
        Alert.alert("Thất bại", "Không tìm thấy tài khoản với email này!");
      }
    } catch (error) {
      console.error("❌ Lỗi quên mật khẩu:", error);
      Alert.alert(
        "Lỗi",
        "Không thể xử lý yêu cầu. Vui lòng kiểm tra lại email hoặc thử lại sau."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Quên mật khẩu</Text>
      <Text style={styles.subtitle}>
        Nhập email của bạn để kiểm tra tài khoản
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Email của bạn"
        keyboardType="email-address"
        autoCapitalize="none"
        value={email}
        onChangeText={setEmail}
      />

      {loading ? (
        <ActivityIndicator size="large" color="#E57373" />
      ) : (
        <TouchableOpacity style={styles.button} onPress={handleForgotPassword}>
          <Text style={styles.buttonText}>Xác nhận</Text>
        </TouchableOpacity>
      )}

      <TouchableOpacity onPress={() => router.replace("/(auth)/login")}>
        <Text style={styles.linkText}>← Quay lại đăng nhập</Text>
      </TouchableOpacity>
    </View>
  );
}

// 💅 Giao diện hiện đại đồng nhất
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#E57373",
    marginBottom: 10,
  },
  subtitle: {
    color: "#666",
    fontSize: 14,
    textAlign: "center",
    marginBottom: 25,
  },
  input: {
    width: "100%",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    padding: 10,
    fontSize: 15,
    marginBottom: 15,
  },
  button: {
    width: "100%",
    backgroundColor: "#E57373",
    paddingVertical: 14,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
  },
  buttonText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  linkText: {
    color: "#E57373",
    fontWeight: "bold",
    marginTop: 20,
  },
});
