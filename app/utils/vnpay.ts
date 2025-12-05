import * as CryptoJS from "crypto-js";

export interface VNPayParams {
  amount: number;
  tmnCode: string;
  secret: string;
  returnUrl: string;
}

/**
 * ✅ Tạo URL thanh toán VNPay hợp lệ (SHA512 chuẩn)
 */
export const buildVNPayUrl = ({
  amount,
  tmnCode,
  secret,
  returnUrl,
}: VNPayParams): string => {
  const vnp_Version = "2.1.0";
  const vnp_Command = "pay";
  const vnp_TmnCode = tmnCode;
  const vnp_Amount = Math.round(amount * 100);
  const vnp_CreateDate = formatDate(new Date());
  const vnp_CurrCode = "VND";
  const vnp_IpAddr = "127.0.0.1";
  const vnp_Locale = "vn";
  const vnp_OrderInfo = `Thanh toan don hang #${vnp_CreateDate}`;
  const vnp_OrderType = "other";
  const vnp_ReturnUrl = returnUrl;
  const vnp_TxnRef = Date.now().toString();

  // ✅ B1: tạo object dữ liệu đầu vào
  const inputData: Record<string, string> = {
    vnp_Amount: vnp_Amount.toString(),
    vnp_Command,
    vnp_CreateDate,
    vnp_CurrCode,
    vnp_IpAddr,
    vnp_Locale,
    vnp_OrderInfo,
    vnp_OrderType,
    vnp_ReturnUrl,
    vnp_TmnCode,
    vnp_TxnRef,
    vnp_Version,
  };

  // ✅ B2: sắp xếp key
  const sortedKeys = Object.keys(inputData).sort();

  // ✅ B3: tạo chuỗi hash (chưa encode!)
  const signData = sortedKeys
    .map((key) => `${key}=${inputData[key]}`)
    .join("&");

  // ✅ B4: tạo HMAC SHA512 (chuẩn PHP SDK)
  const hmac = CryptoJS.HmacSHA512(signData, secret);
  const vnp_SecureHash = CryptoJS.enc.Hex.stringify(hmac);

  // ✅ B5: ghép URL (lúc này mới encode value)
  const params = new URLSearchParams();
  sortedKeys.forEach((key) => {
    params.append(key, inputData[key]);
  });
  params.append("vnp_SecureHashType", "SHA512");
  params.append("vnp_SecureHash", vnp_SecureHash);

  const paymentUrl = `https://sandbox.vnpayment.vn/paymentv2/vpcpay.html?${params.toString()}`;

  console.log("🔑 signData:", signData);
  console.log("🔒 hash:", vnp_SecureHash);
  console.log("✅ VNPay URL:", paymentUrl);

  return paymentUrl;
};

function formatDate(date: Date): string {
  const yyyy = date.getFullYear();
  const MM = String(date.getMonth() + 1).padStart(2, "0");
  const dd = String(date.getDate()).padStart(2, "0");
  const HH = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  const ss = String(date.getSeconds()).padStart(2, "0");
  return `${yyyy}${MM}${dd}${HH}${mm}${ss}`;
}
