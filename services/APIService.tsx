import AsyncStorage from "@react-native-async-storage/async-storage";
import { Alert } from "react-native";

const API_URL = "http://10.17.6.150:8080/api"; // ⚠️ Không có dấu "/" ở cuối

// ---------------- Helper Functions ----------------
function stripTrailingSlash(s: string) {
  return s.replace(/\/+$/, "");
}

function baseApi() {
  return stripTrailingSlash(API_URL);
}

/**
 * ✅ Ghép URL ảnh hợp lệ cho mọi trường hợp
 */
function normalizeImagePath(endpoint: string, imgName: string): string {
  if (!imgName) return "";

  const raw = String(imgName).trim();
  if (/^https?:\/\//i.test(raw)) return raw;

  const host = baseApi();

  if (/^\/?public\//i.test(raw)) {
    return `${host}/${raw.replace(/^\/+/, "")}`;
  }

  const ep = endpoint.replace(/^\/+/, "");
  return `${host}/${ep}/image/${encodeURIComponent(raw)}`;
}

/**
 * ✅ Lấy JWT token từ AsyncStorage (cắt bỏ “Bearer” nếu có)
 */
async function getToken() {
  const token = await AsyncStorage.getItem("jwt-token");
  return token ? token.trim().replace(/^Bearer\s+/i, "") : null;
}

/**
 * ✅ Gọi API an toàn – chống lỗi JSON, log rõ lỗi
 */
export async function callApi(
  endpoint: string,
  method: string,
  data: any = null
): Promise<{ data: any; status: number }> {
  const token = await getToken();

  const headers = new Headers();
  headers.append("Accept", "application/json");
  if (token) headers.append("Authorization", `Bearer ${token}`);
  if (data && ["POST", "PUT", "PATCH"].includes(method.toUpperCase())) {
    headers.append("Content-Type", "application/json");
  }

  const options: RequestInit = { method, headers };
  if (data && ["POST", "PUT", "PATCH"].includes(method.toUpperCase())) {
    options.body = JSON.stringify(data);
  }

  const url = `${baseApi()}/${String(endpoint).replace(/^\/+/, "")}`;
  console.log(`🌐 ${method} → ${url}`);

  try {
    const res = await fetch(url, options);

    // ❌ Nếu lỗi HTTP 4xx/5xx
    if (!res.ok) {
      const errText = await res.text();
      console.error(`❌ API ${res.status}: ${errText}`);
      throw new Error(`HTTP ${res.status}: ${errText || "Server Error"}`);
    }

    // ✅ An toàn khi parse JSON
    const text = await res.text();
    let json: any = {};
    try {
      json = text ? JSON.parse(text) : {};
    } catch {
      console.warn("⚠️ Server không trả JSON hợp lệ, trả text:", text);
      json = { raw: text };
    }

    // ✅ Chuẩn hoá ảnh (nếu có)
    if (json?.content && Array.isArray(json.content)) {
      json.content = json.content.map((it: any) => {
        if (it?.image) it.image = normalizeImagePath("public/products", it.image);
        return it;
      });
    } else if (json && typeof json === "object" && json.image) {
      json.image = normalizeImagePath("public/products", json.image);
    }

    return { data: json, status: res.status };
  } catch (error: any) {
    console.error("🚨 callApi error:", error?.message || error);
    throw error;
  }
}

// ---------------- CRUD Helpers ----------------
export function GET_ALL(endpoint: string) {
  return callApi(endpoint, "GET");
}

export function GET_ID(endpoint: string, id: string | number) {
  return callApi(`${endpoint}/${id}`, "GET");
}

export function POST_ADD(endpoint: string, data: any) {
  return callApi(endpoint, "POST", data);
}

export function PUT_EDIT(endpoint: string, data: any) {
  return callApi(endpoint, "PUT", data);
}

export function DELETE_ID(endpoint: string, id: string | number) {
  return callApi(`${endpoint}/${id}`, "DELETE");
}

// ---------------- Cart APIs ----------------
export async function DELETE_CART_ITEM(cartId: string | number, productId: string | number) {
  try {
    const res = await callApi(`public/carts/${cartId}/product/${productId}`, "DELETE");
    return { success: true, data: res.data };
  } catch (error: any) {
    console.error("❌ DELETE_CART_ITEM:", error);
    return { success: false, message: error.message };
  }
}

export async function GET_CART_BY_USER(email: string, cartId: string) {
  try {
    const res = await callApi(`public/users/${email}/carts/${cartId}`, "GET");
    return res.data;
  } catch (error: any) {
    console.error("❌ GET_CART_BY_USER:", error);
    return null;
  }
}

// ---------------- Image URL ----------------
export function GET_IMG(endpoint: string, imgName: string): string {
  return normalizeImagePath(endpoint, imgName);
}

// ---------------- Auth (Đăng nhập) ----------------
export async function POST_LOGIN(email: string, password: string): Promise<void> {
  try {
    const res = await callApi("login", "POST", { email, password });

    const token =
      res.data?.["jwt-token"] ||
      res.data?.jwt ||
      res.data?.token ||
      res.data?.accessToken ||
      res.data?.access_token;

    if (!token) throw new Error("Không nhận được JWT từ server.");

    await AsyncStorage.setItem("jwt-token", String(token).trim());
    await AsyncStorage.setItem("userEmail", email);

    // ✅ Lấy giỏ hàng người dùng sau đăng nhập
    try {
      const userRes = await callApi(`public/users/email/${email}`, "GET");
      const udata = userRes?.data ?? {};
      const cartId =
        udata?.cart?.cartId ??
        udata?.cartId ??
        udata?.data?.cart?.cartId ??
        udata?.data?.cartId;

      if (cartId) await AsyncStorage.setItem("cartId", String(cartId));
    } catch {
      console.log("⚠️ Không lấy được giỏ hàng sau đăng nhập (bỏ qua)");
    }

    Alert.alert("🎉 Đăng nhập thành công!");
  } catch (err: any) {
    console.error("Login error:", err?.message || err);
    Alert.alert("❌ Đăng nhập thất bại", "Vui lòng kiểm tra lại tài khoản hoặc mạng.");
  }
}
