import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { cartAPI, ordersAPI } from '../../api';
import { useTheme } from '../../contexts/ThemeContext';

const dinhDangGia = (gia) =>
  new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(Number(gia) || 0);

const CheckoutScreen = ({ route, navigation }) => {
  const { colors } = useTheme();
  const [gioHang, setGioHang] = useState(route?.params?.cart || null);
  const [phuongThucThanhToan, setPhuongThucThanhToan] = useState('cash');
  const [dangTaiGioHang, setDangTaiGioHang] = useState(!route?.params?.cart);
  const [dangGuiDon, setDangGuiDon] = useState(false);
  const [thongTinGiaoHang, setThongTinGiaoHang] = useState({
    fullName: '',
    phone: '',
    address: '',
    city: '',
    district: '',
    ward: '',
  });

  useEffect(() => {
    if (route?.params?.cart) {
      return;
    }

    const taiGioHang = async () => {
      try {
        setDangTaiGioHang(true);
        const duLieuGioHang = await cartAPI.getCart();
        setGioHang(duLieuGioHang);
      } catch (loi) {
        console.error('Load checkout cart error:', loi);
        setGioHang(null);
      } finally {
        setDangTaiGioHang(false);
      }
    };

    taiGioHang();
  }, [route?.params?.cart]);

  const xuLyDatHang = async () => {
    if (!thongTinGiaoHang.fullName || !thongTinGiaoHang.phone || !thongTinGiaoHang.address) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập họ tên, số điện thoại và địa chỉ.');
      return;
    }

    if (phuongThucThanhToan !== 'cash') {
      Alert.alert('Chưa hỗ trợ', 'Bản này chỉ để phương thức thanh toán khi nhận hàng.');
      return;
    }

    try {
      setDangGuiDon(true);
      const donHangMoi = await ordersAPI.create({
        shippingAddress: thongTinGiaoHang,
        paymentMethod: phuongThucThanhToan,
      });

      Alert.alert('Đặt hàng thành công', 'Đơn hàng của bạn đã được tạo.');
      navigation.replace('OrderDetail', { orderId: donHangMoi._id });
    } catch (loi) {
      console.error('Checkout error:', loi);
      Alert.alert('Có lỗi', 'Không thể tạo đơn hàng.');
    } finally {
      setDangGuiDon(false);
    }
  };

  if (dangTaiGioHang) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.centerText, { color: colors.text }]}>Đang tải dữ liệu thanh toán...</Text>
      </View>
    );
  }

  if (!gioHang?.items?.length) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background, padding: 24 }]}>
        <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Không có sản phẩm để thanh toán</Text>
          <TouchableOpacity
            style={[styles.mainButton, { backgroundColor: colors.primary }]}
            onPress={() => navigation.navigate('Home')}
          >
            <Text style={[styles.mainButtonText, { color: colors.primaryText }]}>Quay về trang chủ</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const tongTien = Number(gioHang.totalAmount || 0) + 30000;

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Thông tin giao hàng</Text>

        {[
          ['fullName', 'Họ và tên'],
          ['phone', 'Số điện thoại'],
          ['address', 'Địa chỉ'],
          ['ward', 'Phường / xã'],
          ['district', 'Quận / huyện'],
          ['city', 'Tỉnh / thành phố'],
        ].map(([tenTruong, nhan]) => (
          <TextInput
            key={tenTruong}
            value={thongTinGiaoHang[tenTruong]}
            onChangeText={(giaTri) => setThongTinGiaoHang((cu) => ({ ...cu, [tenTruong]: giaTri }))}
            placeholder={nhan}
            placeholderTextColor={colors.textMuted}
            style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]}
          />
        ))}
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Phương thức thanh toán</Text>

        <TouchableOpacity
          style={[
            styles.paymentOption,
            {
              borderColor: phuongThucThanhToan === 'cash' ? colors.primary : colors.border,
              backgroundColor: phuongThucThanhToan === 'cash' ? colors.accentSoft : colors.background,
            },
          ]}
          onPress={() => setPhuongThucThanhToan('cash')}
        >
          <Text style={{ color: colors.text }}>Thanh toán khi nhận hàng (COD)</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.paymentOption,
            {
              borderColor: phuongThucThanhToan === 'momo' ? colors.primary : colors.border,
              backgroundColor: phuongThucThanhToan === 'momo' ? colors.accentSoft : colors.background,
            },
          ]}
          onPress={() => setPhuongThucThanhToan('momo')}
        >
          <Text style={{ color: colors.text }}>Ví điện tử MoMo (demo)</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Tóm tắt đơn hàng</Text>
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
          <Text style={[styles.totalValue, { color: colors.primary }]}>{dinhDangGia(tongTien)}</Text>
        </View>

        <TouchableOpacity
          onPress={xuLyDatHang}
          disabled={dangGuiDon}
          style={[styles.mainButton, { backgroundColor: colors.primary }, dangGuiDon && styles.buttonDisabled]}
        >
          <Text style={[styles.mainButtonText, { color: colors.primaryText }]}>
            {dangGuiDon ? 'Đang xử lý...' : 'Xác nhận đặt hàng'}
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    width: '100%',
    maxWidth: 980,
    alignSelf: 'center',
    padding: 16,
    paddingBottom: 30,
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
  card: {
    borderWidth: 1,
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: '700',
    marginBottom: 14,
  },
  input: {
    height: 44,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    marginBottom: 12,
  },
  paymentOption: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 10,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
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
  buttonDisabled: {
    opacity: 0.7,
  },
});

export default CheckoutScreen;
