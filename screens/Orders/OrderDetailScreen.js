import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { ordersAPI } from '../../api';

const dinhDangGia = (gia) =>
  new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(Number(gia) || 0);

const dinhDangNgay = (ngayGio) => {
  if (!ngayGio) {
    return 'Đang cập nhật';
  }

  return new Date(ngayGio).toLocaleString('vi-VN');
};

const mauTrangThai = {
  pending: { label: 'Chờ xác nhận', color: '#f59e0b' },
  processing: { label: 'Đang xử lý', color: '#2563eb' },
  shipped: { label: 'Đang giao', color: '#7c3aed' },
  delivered: { label: 'Đã giao', color: '#16a34a' },
  cancelled: { label: 'Đã hủy', color: '#dc2626' },
};

const OrderDetailScreen = ({ route }) => {
  const maDonHang = route?.params?.orderId;
  const [chiTietDonHang, setChiTietDonHang] = useState(null);
  const [dangTai, setDangTai] = useState(true);

  useEffect(() => {
    const taiChiTietDonHang = async () => {
      try {
        setDangTai(true);
        const duLieuDonHang = await ordersAPI.getById(maDonHang);
        setChiTietDonHang(duLieuDonHang);
      } catch (loi) {
        console.error('Load order detail error:', loi);
        setChiTietDonHang(null);
      } finally {
        setDangTai(false);
      }
    };

    taiChiTietDonHang();
  }, [maDonHang]);

  const huyDonHang = async () => {
    try {
      await ordersAPI.updateStatus(chiTietDonHang._id, 'cancelled');
      const donHangMoi = await ordersAPI.getById(chiTietDonHang._id);
      setChiTietDonHang(donHangMoi);
      Alert.alert('Thành công', 'Đơn hàng đã được hủy.');
    } catch (loi) {
      console.error('Cancel order error:', loi);
      Alert.alert('Có lỗi', 'Không thể hủy đơn hàng.');
    }
  };

  if (dangTai) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#d62839" />
        <Text style={styles.centerText}>Đang tải chi tiết đơn hàng...</Text>
      </View>
    );
  }

  if (!chiTietDonHang) {
    return (
      <View style={styles.center}>
        <Text style={styles.centerText}>Không tìm thấy đơn hàng.</Text>
      </View>
    );
  }

  const thongTinTrangThai = mauTrangThai[chiTietDonHang.status] || { label: chiTietDonHang.status, color: '#6b7280' };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <View style={styles.headerRow}>
          <Text style={styles.orderCode}>Mã đơn: {chiTietDonHang._id}</Text>
          <View style={[styles.badge, { backgroundColor: thongTinTrangThai.color }]}>
            <Text style={styles.badgeText}>{thongTinTrangThai.label}</Text>
          </View>
        </View>
        <Text style={styles.metaText}>Ngày đặt: {dinhDangNgay(chiTietDonHang.createdAt)}</Text>
        <Text style={styles.metaText}>
          Thanh toán: {chiTietDonHang.paymentMethod === 'cash' ? 'COD' : 'MoMo'}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Địa chỉ giao hàng</Text>
        <Text style={styles.lineText}>{chiTietDonHang.shippingAddress?.fullName || 'Chưa có tên người nhận'}</Text>
        <Text style={styles.lineText}>{chiTietDonHang.shippingAddress?.phone || 'Chưa có số điện thoại'}</Text>
        <Text style={styles.lineText}>{chiTietDonHang.shippingAddress?.address || 'Chưa có địa chỉ'}</Text>
        <Text style={styles.lineText}>
          {[chiTietDonHang.shippingAddress?.ward, chiTietDonHang.shippingAddress?.district, chiTietDonHang.shippingAddress?.city]
            .filter(Boolean)
            .join(', ') || 'Chưa có khu vực'}
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Sản phẩm đã đặt</Text>
        {(chiTietDonHang.orderItems || []).map((sanPham, viTri) => (
          <View key={`${sanPham.name}-${viTri}`} style={styles.itemRow}>
            <View style={styles.itemLeft}>
              <Text style={styles.itemName}>{sanPham.name}</Text>
              <Text style={styles.itemQty}>Số lượng: {sanPham.quantity}</Text>
            </View>
            <Text style={styles.itemPrice}>{dinhDangGia(sanPham.price)}</Text>
          </View>
        ))}
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Tổng kết</Text>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Tiền hàng</Text>
          <Text style={styles.summaryValue}>{dinhDangGia(chiTietDonHang.itemsPrice || chiTietDonHang.totalAmount)}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.summaryLabel}>Phí vận chuyển</Text>
          <Text style={styles.summaryValue}>{dinhDangGia(chiTietDonHang.shippingPrice || 30000)}</Text>
        </View>
        <View style={styles.summaryRow}>
          <Text style={styles.totalLabel}>Tổng cộng</Text>
          <Text style={styles.totalValue}>{dinhDangGia(chiTietDonHang.totalPrice || chiTietDonHang.totalAmount)}</Text>
        </View>
      </View>

      {!['cancelled', 'delivered'].includes(chiTietDonHang.status) && (
        <TouchableOpacity style={styles.cancelButton} onPress={huyDonHang}>
          <Text style={styles.cancelButtonText}>Hủy đơn hàng</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6f7fb',
  },
  content: {
    width: '100%',
    maxWidth: 960,
    alignSelf: 'center',
    padding: 16,
    paddingBottom: 30,
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: 240,
    backgroundColor: '#f6f7fb',
  },
  centerText: {
    marginTop: 12,
    color: '#374151',
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#dbe1ea',
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 12,
    marginBottom: 10,
  },
  orderCode: {
    flex: 1,
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  badge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  badgeText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  metaText: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 6,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111827',
    marginBottom: 12,
  },
  lineText: {
    fontSize: 14,
    color: '#374151',
    marginBottom: 6,
  },
  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  itemLeft: {
    flex: 1,
    marginRight: 12,
  },
  itemName: {
    fontSize: 15,
    fontWeight: '600',
    color: '#111827',
  },
  itemQty: {
    marginTop: 4,
    color: '#6b7280',
  },
  itemPrice: {
    fontWeight: '700',
    color: '#d62839',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  summaryLabel: {
    color: '#6b7280',
  },
  summaryValue: {
    color: '#111827',
    fontWeight: '500',
  },
  totalLabel: {
    color: '#111827',
    fontWeight: '700',
    fontSize: 16,
  },
  totalValue: {
    color: '#d62839',
    fontWeight: '700',
    fontSize: 18,
  },
  cancelButton: {
    backgroundColor: '#d62839',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#ffffff',
    fontWeight: '700',
  },
});

export default OrderDetailScreen;
