import { View, Text, TouchableOpacity } from "react-native";
import { useRouter } from "expo-router";

export default function NotFoundScreen() {
  const router = useRouter();

  return (
    <View
      style={{
        flex: 1,
        justifyContent: "center",
        alignItems: "center",
        backgroundColor: "#fff",
      }}
    >
      <Text style={{ fontSize: 20, color: "#e57373", fontWeight: "bold" }}>
        Trang không tồn tại 😢
      </Text>
      <TouchableOpacity
        onPress={() => router.replace("/(auth)/login")}
        style={{
          marginTop: 20,
          backgroundColor: "#e57373",
          paddingVertical: 10,
          paddingHorizontal: 20,
          borderRadius: 8,
        }}
      >
        <Text style={{ color: "#fff", fontSize: 16 }}>Quay lại đăng nhập</Text>
      </TouchableOpacity>
    </View>
  );
}
