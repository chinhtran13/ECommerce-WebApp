import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ordersAPI } from '../../api';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';

const dinhDangGia = (gia) =>
  new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(Number(gia) || 0);

const trangThaiDonHang = {
  pending: 'Chờ xác nhận',
  processing: 'Đang xử lý',
  shipped: 'Đang giao',
  delivered: 'Đã giao',
  cancelled: 'Đã hủy',
};

const ProfileScreen = ({ navigation }) => {
  const { colors } = useTheme();
  const { daDangNhap, nguoiDung, dangXuat, dangTaiTaiKhoan } = useAuth();
  const [danhSachDonHang, setDanhSachDonHang] = useState([]);
  const [dangTaiDonHang, setDangTaiDonHang] = useState(false);

  useEffect(() => {
    if (daDangNhap) {
      taiDonHang();
    }
  }, [daDangNhap]);

  const taiDonHang = async () => {
    try {
      setDangTaiDonHang(true);
      const duLieuDonHang = await ordersAPI.getAll();
      setDanhSachDonHang(duLieuDonHang || []);
    } catch (loi) {
      console.error('Load orders error:', loi);
      setDanhSachDonHang([]);
    } finally {
      setDangTaiDonHang(false);
    }
  };

  const xuLyDangXuat = async () => {
    try {
      await dangXuat();
      navigation.reset({
        index: 0,
        routes: [{ name: 'Home' }],
      });
    } catch (loi) {
      console.error('Logout error:', loi);
      Alert.alert('Có lỗi', 'Không thể đăng xuất lúc này.');
    }
  };

  if (dangTaiTaiKhoan) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!daDangNhap) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background, padding: 24 }]}>
        <View style={[styles.guestCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.guestTitle, { color: colors.text }]}>Bạn chưa đăng nhập</Text>
          <Text style={[styles.guestText, { color: colors.textMuted }]}>
            Hãy đăng nhập để xem đơn hàng và thông tin tài khoản.
          </Text>
          <TouchableOpacity
            style={[styles.mainButton, { backgroundColor: colors.primary }]}
            onPress={() => navigation.navigate('Login')}
          >
            <Text style={[styles.mainButtonText, { color: colors.primaryText }]}>Đăng nhập ngay</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      <View style={[styles.profileCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.name, { color: colors.text }]}>{nguoiDung?.fullName || 'Nguoi dung'}</Text>
        <Text style={[styles.info, { color: colors.textMuted }]}>{nguoiDung?.email || 'Chua co email'}</Text>
        <Text style={[styles.info, { color: colors.textMuted }]}>Vai trò: {nguoiDung?.role || 'user'}</Text>

        <View style={styles.actionRow}>
          <TouchableOpacity
            style={[styles.mainButton, { backgroundColor: colors.primary }]}
            onPress={() => navigation.navigate('Cart')}
          >
            <Text style={[styles.mainButtonText, { color: colors.primaryText }]}>Xem giỏ hàng</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.outlineButton, { borderColor: colors.border }]}
            onPress={xuLyDangXuat}
          >
            <Text style={[styles.outlineButtonText, { color: colors.text }]}>Đăng xuất</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Đơn hàng của tôi</Text>
        <TouchableOpacity onPress={taiDonHang}>
          <Text style={[styles.reloadText, { color: colors.primary }]}>Tải lại</Text>
        </TouchableOpacity>
      </View>

      {dangTaiDonHang ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : danhSachDonHang.length > 0 ? (
        danhSachDonHang.map((donHang) => (
          <TouchableOpacity
            key={donHang._id}
            onPress={() => navigation.navigate('OrderDetail', { orderId: donHang._id })}
            style={[styles.orderCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
          >
            <Text style={[styles.orderCode, { color: colors.text }]}>Mã đơn: {donHang._id}</Text>
            <Text style={[styles.orderLine, { color: colors.textMuted }]}>
              Trạng thái: {trangThaiDonHang[donHang.status] || donHang.status}
            </Text>
            <Text style={[styles.orderLine, { color: colors.textMuted }]}>
              Tổng tiền: {dinhDangGia(donHang.totalAmount)}
            </Text>
          </TouchableOpacity>
        ))
      ) : (
        <View style={[styles.emptyCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.guestText, { color: colors.textMuted }]}>Bạn chưa có đơn hàng nào.</Text>
        </View>
      )}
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
  guestCard: {
    width: '100%',
    maxWidth: 460,
    borderWidth: 1,
    borderRadius: 18,
    padding: 24,
  },
  guestTitle: {
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 10,
  },
  guestText: {
    fontSize: 14,
    lineHeight: 21,
    textAlign: 'center',
  },
  profileCard: {
    borderWidth: 1,
    borderRadius: 18,
    padding: 20,
  },
  name: {
    fontSize: 24,
    fontWeight: '700',
  },
  info: {
    fontSize: 14,
    marginTop: 6,
  },
  actionRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 18,
  },
  mainButton: {
    borderRadius: 10,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  mainButtonText: {
    fontSize: 14,
    fontWeight: '700',
  },
  outlineButton: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 18,
    paddingVertical: 12,
  },
  outlineButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  sectionHeader: {
    marginTop: 24,
    marginBottom: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
  },
  reloadText: {
    fontSize: 14,
    fontWeight: '600',
  },
  orderCard: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
  },
  orderCode: {
    fontSize: 15,
    fontWeight: '700',
    marginBottom: 8,
  },
  orderLine: {
    fontSize: 14,
    marginBottom: 6,
  },
  emptyCard: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 24,
  },
});

export default ProfileScreen;
