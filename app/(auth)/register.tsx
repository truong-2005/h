import React, { useState } from "react";
import {
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { callApi } from "../../services/APIService";

export default function RegisterScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    mobileNumber: "",
    email: "",
    password: "",
    address: {
      addressId: 0,
      street: "",
      buildingName: "",
      city: "",
      state: "",
      country: "",
      pincode: "",
    },
  });

  const handleChange = (key: string, value: string) => {
    setForm({ ...form, [key]: value });
  };

  const handleAddressChange = (key: string, value: string) => {
    setForm({ ...form, address: { ...form.address, [key]: value } });
  };

  const handleRegister = async () => {
    if (!form.email || !form.password || !form.firstName || !form.lastName) {
      Alert.alert("Lỗi", "Vui lòng nhập đầy đủ thông tin bắt buộc!");
      return;
    }

    setLoading(true);
    try {
      const payload = { userId: 0, ...form };
      const response = await callApi("register", "POST", payload);

      if (response.status === 200 || response.status === 201) {
        Alert.alert("Thành công", "Đăng ký thành công! Vui lòng đăng nhập.");
        router.replace("/(auth)/login");
      } else {
        Alert.alert("Thất bại", "Không thể đăng ký. Vui lòng thử lại.");
      }
    } catch (error: any) {
      console.error("❌ Lỗi khi đăng ký:", error);
      Alert.alert("Lỗi", "Email đã tồn tại hoặc dữ liệu không hợp lệ!");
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
          <View style={styles.formWrapper}>
            <Text style={styles.title}>Tạo tài khoản mới ✨</Text>
            <Text style={styles.subtitle}>Hãy nhập đầy đủ thông tin bên dưới</Text>

            {/* Họ và tên */}
            <View style={styles.row}>
              <TextInput
                style={[styles.input, { flex: 1, marginRight: 8 }]}
                placeholder="Họ"
                value={form.firstName}
                onChangeText={(v) => handleChange("firstName", v)}
              />
              <TextInput
                style={[styles.input, { flex: 1 }]}
                placeholder="Tên"
                value={form.lastName}
                onChangeText={(v) => handleChange("lastName", v)}
              />
            </View>

            {/* Liên hệ */}
            <TextInput
              style={styles.input}
              placeholder="Số điện thoại"
              keyboardType="phone-pad"
              value={form.mobileNumber}
              onChangeText={(v) => handleChange("mobileNumber", v)}
            />
            <TextInput
              style={styles.input}
              placeholder="Email"
              keyboardType="email-address"
              autoCapitalize="none"
              value={form.email}
              onChangeText={(v) => handleChange("email", v)}
            />
            <TextInput
              style={styles.input}
              placeholder="Mật khẩu"
              secureTextEntry
              value={form.password}
              onChangeText={(v) => handleChange("password", v)}
            />

            {/* Địa chỉ */}
            <Text style={styles.sectionTitle}>Địa chỉ</Text>
            <TextInput
              style={styles.input}
              placeholder="Tên tòa nhà"
              value={form.address.buildingName}
              onChangeText={(v) => handleAddressChange("buildingName", v)}
            />
            <TextInput
              style={styles.input}
              placeholder="Đường"
              value={form.address.street}
              onChangeText={(v) => handleAddressChange("street", v)}
            />
            <TextInput
              style={styles.input}
              placeholder="Thành phố"
              value={form.address.city}
              onChangeText={(v) => handleAddressChange("city", v)}
            />
            <TextInput
              style={styles.input}
              placeholder="Tỉnh / Bang"
              value={form.address.state}
              onChangeText={(v) => handleAddressChange("state", v)}
            />
            <TextInput
              style={styles.input}
              placeholder="Quốc gia"
              value={form.address.country}
              onChangeText={(v) => handleAddressChange("country", v)}
            />
            <TextInput
              style={styles.input}
              placeholder="Mã bưu chính"
              keyboardType="number-pad"
              value={form.address.pincode}
              onChangeText={(v) => handleAddressChange("pincode", v)}
            />

            {/* Nút đăng ký */}
            {loading ? (
              <ActivityIndicator size="large" color="#FF4C4C" style={{ marginTop: 20 }} />
            ) : (
              <TouchableOpacity activeOpacity={0.8} onPress={handleRegister}>
                <LinearGradient
                  colors={["#FF758C", "#FF4C4C"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.button}
                >
                  <Text style={styles.buttonText}>Đăng ký</Text>
                </LinearGradient>
              </TouchableOpacity>
            )}

            {/* Quay lại */}
            <TouchableOpacity onPress={() => router.replace("/(auth)/login")}>
              <Text style={styles.linkText}>← Quay lại đăng nhập</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    flexGrow: 1,
    justifyContent: "center",
    paddingVertical: 30,
  },
  formWrapper: {
    backgroundColor: "rgba(255,255,255,0.95)",
    borderRadius: 25,
    marginHorizontal: 20,
    padding: 25,
    ...Platform.select({
      ios: {
        shadowColor: "#000",
        shadowOpacity: 0.15,
        shadowRadius: 8,
        shadowOffset: { width: 0, height: 4 },
      },
      android: {
        elevation: 5,
      },
    }),
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#FF4C4C",
    textAlign: "center",
  },
  subtitle: {
    fontSize: 15,
    color: "#555",
    textAlign: "center",
    marginBottom: 25,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  sectionTitle: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#FF4C4C",
    marginTop: 12,
    marginBottom: 6,
  },
  input: {
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: "#ddd",
    marginBottom: 10,
    fontSize: 15,
  },
  button: {
    marginTop: 15,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 18,
  },
  linkText: {
    color: "#FF4C4C",
    fontWeight: "600",
    textAlign: "center",
    marginTop: 20,
    fontSize: 15,
  },
});
