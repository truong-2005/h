import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { callApi } from "../../services/APIService";

export default function LoginScreen() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert("Lỗi", "Vui lòng nhập đầy đủ email và mật khẩu!");
      return;
    }

    setLoading(true);
    try {
      const response = await callApi("login", "POST", { email, password });
      const token = response.data["jwt-token"];

      if (token) {
        await AsyncStorage.setItem("jwt-token", token);
        await AsyncStorage.setItem("userEmail", email);

        try {
          const userResponse = await callApi(`public/users/email/${email}`, "GET");
          if (userResponse.data && userResponse.data.cart) {
            await AsyncStorage.setItem(
              "cartId",
              userResponse.data.cart.cartId.toString()
            );
          }
        } catch (e) {
          console.error("Lỗi khi lấy cartId sau khi login:", e);
        }

        Alert.alert("Thành công", "Đăng nhập thành công!");
        router.replace("/(home)");
      } else {
        Alert.alert("Thất bại", "Đăng nhập thất bại, vui lòng thử lại.");
      }
    } catch (error) {
      console.error("❌ Lỗi đăng nhập:", error);
      Alert.alert("Lỗi", "Không thể kết nối đến server hoặc sai thông tin đăng nhập.");
    } finally {
      setLoading(false);
    }
  };

  const goToRegister = () => router.push("/(auth)/register");
  const goToForgot = () => router.push("/(auth)/forgotpassword");

  return (
    <LinearGradient
      colors={["#FF4C4C", "#FF758C"]}
      style={{ flex: 1 }}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <View style={styles.innerContainer}>
            <Text style={styles.title}>Welcome Back 👋</Text>
            <Text style={styles.subtitle}>Đăng nhập để tiếp tục</Text>

            <View style={styles.inputContainer}>
              <TextInput
                style={styles.input}
                placeholder="Email"
                placeholderTextColor="#aaa"
                keyboardType="email-address"
                autoCapitalize="none"
                value={email}
                onChangeText={setEmail}
              />

              <TextInput
                style={styles.input}
                placeholder="Mật khẩu"
                placeholderTextColor="#aaa"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />
            </View>

            {loading ? (
              <ActivityIndicator size="large" color="#fff" style={{ marginTop: 20 }} />
            ) : (
              <TouchableOpacity activeOpacity={0.8} onPress={handleLogin}>
                <LinearGradient
                  colors={["#FF758C", "#FF4C4C"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.loginButton}
                >
                  <Text style={styles.loginText}>Đăng nhập</Text>
                </LinearGradient>
              </TouchableOpacity>
            )}

            <View style={styles.linksContainer}>
              <TouchableOpacity onPress={goToForgot}>
                <Text style={styles.linkText}>Quên mật khẩu?</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={goToRegister}>
                <Text style={styles.linkText}>Đăng ký ngay</Text>
              </TouchableOpacity>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

// 💅 Giao diện giống Figma
const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
    justifyContent: "center",
  },
  innerContainer: {
    padding: 30,
    backgroundColor: "rgba(255,255,255,0.9)",
    marginHorizontal: 20,
    borderRadius: 25,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.2,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 4 },
      },
      android: {
        elevation: 5,
      },
    }),
  },
  title: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#FF4C4C",
    textAlign: "center",
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: "#444",
    textAlign: "center",
    marginBottom: 25,
  },
  inputContainer: {
    width: "100%",
    marginBottom: 10,
  },
  input: {
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#ddd",
    marginBottom: 12,
  },
  loginButton: {
    marginTop: 15,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
  },
  loginText: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "bold",
  },
  linksContainer: {
    marginTop: 25,
    flexDirection: "row",
    justifyContent: "space-between",
  },
  linkText: {
    color: "#FF4C4C",
    fontWeight: "600",
    fontSize: 15,
  },
});
