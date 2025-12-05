// styles.ts
import { StyleSheet } from "react-native";
import { COLORS, FONTS, SHADOW, RADIUS } from "./theme";

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  headerGradient: {
    height: 160,
    borderBottomLeftRadius: 25,
    borderBottomRightRadius: 25,
    overflow: "hidden",
  },
  searchBox: {
    marginHorizontal: 20,
    marginTop: -40,
    backgroundColor: COLORS.white,
    borderRadius: 30,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 15,
    height: 50,
    ...SHADOW,
  },
  searchInput: {
    flex: 1,
    fontFamily: FONTS.regular,
    fontSize: 16,
    color: COLORS.textDark,
  },
  productCard: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: RADIUS.md,
    margin: 8,
    padding: 10,
    alignItems: "center",
    ...SHADOW,
  },
  productImage: {
    width: 100,
    height: 100,
    borderRadius: 10,
    marginBottom: 10,
  },
  productName: {
    fontFamily: FONTS.medium,
    fontSize: 14,
    color: COLORS.textDark,
    textAlign: "center",
  },
  productPrice: {
    fontFamily: FONTS.semiBold,
    fontSize: 16,
    color: COLORS.primary,
    marginTop: 5,
  },
});
