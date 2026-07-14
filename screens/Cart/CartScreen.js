import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { cartAPI } from '../../api';
import { useTheme } from '../../contexts/ThemeContext';

const dinhDangGia = (gia) =>
  new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(Number(gia) || 0);

const CartScreen = ({ navigation }) => {
  const { colors } = useTheme();
  const [gioHang, setGioHang] = useState(null);
  const [dangTai, setDangTai] = useState(true);

  useEffect(() => {
    taiGioHang();
  }, []);

  const taiGioHang = async () => {
    try {
      setDangTai(true);
      const duLieuGioHang = await cartAPI.getCart();
      setGioHang(duLieuGioHang);
    } catch (loi) {
      console.error('Load cart error:', loi);
      setGioHang(null);
    } finally {
      setDangTai(false);
    }
  };

  const capNhatSoLuong = async (idMucHang, soLuongMoi) => {
    if (soLuongMoi < 1) {
      return;
    }

    try {
      await cartAPI.updateQuantity(idMucHang, soLuongMoi);
      await taiGioHang();
    } catch (loi) {
      console.error('Update quantity error:', loi);
      Alert.alert('Có lỗi', 'Không thể cập nhật số lượng.');
    }
  };

  const xoaSanPham = async (idMucHang) => {
    try {
      await cartAPI.removeItem(idMucHang);
      await taiGioHang();
    } catch (loi) {
      console.error('Remove item error:', loi);
      Alert.alert('Có lỗi', 'Không thể xóa sản phẩm.');
    }
  };

  if (dangTai) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.centerText, { color: colors.text }]}>Đang tải giỏ hàng...</Text>
      </View>
    );
  }

  if (!gioHang?.items?.length) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background, padding: 24 }]}>
        <View style={[styles.emptyCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.emptyTitle, { color: colors.text }]}>Giỏ hàng đang trống</Text>
          <Text style={[styles.emptyText, { color: colors.textMuted }]}>
            Hãy thêm vài sản phẩm trước khi thanh toán.
          </Text>
          <TouchableOpacity
            style={[styles.mainButton, { backgroundColor: colors.primary }]}
            onPress={() => navigation.navigate('Home')}
          >
            <Text style={[styles.mainButtonText, { color: colors.primaryText }]}>Về trang chủ</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.content}>
        {gioHang.items.map((mucHang) => (
          <View key={mucHang._id || mucHang.product?._id} style={[styles.itemCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Image
              source={{ uri: mucHang.image || mucHang.product?.images?.[0] || 'https://via.placeholder.com/160x160?text=Product' }}
              style={[styles.image, { backgroundColor: colors.surfaceAlt }]}
            />

            <View style={styles.itemInfo}>
              <Text style={[styles.itemName, { color: colors.text }]}>{mucHang.name || mucHang.product?.name}</Text>
              <Text style={[styles.itemPrice, { color: colors.primary }]}>{dinhDangGia(mucHang.price)}</Text>

              <View style={styles.actionRow}>
                <View style={[styles.quantityBox, { borderColor: colors.border }]}>
                  <TouchableOpacity
                    style={[styles.quantityButton, { backgroundColor: colors.surfaceAlt }]}
                    onPress={() => capNhatSoLuong(mucHang._id, mucHang.quantity - 1)}
                  >
                    <Text style={{ color: colors.text }}>-</Text>
                  </TouchableOpacity>
                  <Text style={[styles.quantityText, { color: colors.text }]}>{mucHang.quantity}</Text>
                  <TouchableOpacity
                    style={[styles.quantityButton, { backgroundColor: colors.surfaceAlt }]}
                    onPress={() => capNhatSoLuong(mucHang._id, mucHang.quantity + 1)}
                  >
                    <Text style={{ color: colors.text }}>+</Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity onPress={() => xoaSanPham(mucHang._id)}>
                  <Text style={[styles.removeText, { color: colors.danger }]}>Xóa</Text>
                </TouchableOpacity>
              </View>

              <Text style={[styles.itemTotal, { color: colors.text }]}>
                Thành tiền: {dinhDangGia(mucHang.price * mucHang.quantity)}
              </Text>
            </View>
          </View>
        ))}
      </ScrollView>

      <View style={[styles.footer, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
        <View style={styles.summaryRow}>
          <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>Tạm tính</Text>
          <Text style={[styles.summaryValue, { color: colors.text }]}>{dinhDangGia(gioHang.totalAmount)}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>Phí vận chuyển</Text>
          <Text style={[styles.summaryValue, { color: colors.text }]}>30.000 ₫</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={[styles.totalLabel, { color: colors.text }]}>Tổng cộng</Text>
          <Text style={[styles.totalValue, { color: colors.primary }]}>{dinhDangGia(gioHang.totalAmount + 30000)}</Text>
        </View>

        <TouchableOpacity
          style={[styles.mainButton, { backgroundColor: colors.primary }]}
          onPress={() => navigation.navigate('Checkout', { cart: gioHang })}
        >
          <Text style={[styles.mainButtonText, { color: colors.primaryText }]}>Tiến hành thanh toán</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 220,
  },
  centerText: {
    marginTop: 12,
  },
  emptyCard: {
    width: '100%',
    maxWidth: 440,
    borderWidth: 1,
    borderRadius: 18,
    padding: 24,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 10,
  },
  emptyText: {
    textAlign: 'center',
    lineHeight: 21,
    marginBottom: 18,
  },
  content: {
    width: '100%',
    maxWidth: 980,
    alignSelf: 'center',
    padding: 16,
    paddingBottom: 150,
  },
  itemCard: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 14,
    marginBottom: 14,
    flexDirection: 'row',
  },
  image: {
    width: 96,
    height: 96,
    borderRadius: 12,
  },
  itemInfo: {
    flex: 1,
    marginLeft: 14,
  },
  itemName: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 8,
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 10,
  },
  actionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  quantityBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 10,
    overflow: 'hidden',
  },
  quantityButton: {
    width: 34,
    height: 34,
    justifyContent: 'center',
    alignItems: 'center',
  },
  quantityText: {
    minWidth: 36,
    textAlign: 'center',
    fontWeight: '600',
  },
  removeText: {
    fontWeight: '600',
  },
  itemTotal: {
    fontSize: 14,
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopWidth: 1,
    padding: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  summaryLabel: {
    fontSize: 14,
  },
  summaryValue: {
    fontSize: 14,
    fontWeight: '500',
  },
  totalLabel: {
    fontSize: 17,
    fontWeight: '700',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: '700',
  },
  mainButton: {
    marginTop: 10,
    borderRadius: 10,
    paddingVertical: 13,
    alignItems: 'center',
  },
  mainButtonText: {
    fontSize: 15,
    fontWeight: '700',
  },
});

export default CartScreen;
