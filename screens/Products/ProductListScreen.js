import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { categoriesAPI, productsAPI } from '../../api';
import ProductCard from '../../components/ProductCard';
import { useTheme } from '../../contexts/ThemeContext';

const ProductListScreen = ({ navigation, route }) => {
  const { colors } = useTheme();
  const [danhSachSanPham, setDanhSachSanPham] = useState([]);
  const [danhSachDanhMuc, setDanhSachDanhMuc] = useState([]);
  const [dangTai, setDangTai] = useState(true);
  const [tuKhoaTimKiem, setTuKhoaTimKiem] = useState(route?.params?.search || '');
  const [danhMucDangChon, setDanhMucDangChon] = useState(route?.params?.category || '');
  const [tenDanhMucDangChon, setTenDanhMucDangChon] = useState(route?.params?.categoryName || '');

  useEffect(() => {
    taiDanhMuc();
  }, []);

  useEffect(() => {
    taiSanPham();
  }, [danhMucDangChon]);

  const taiDanhMuc = async () => {
    try {
      const duLieuDanhMuc = await categoriesAPI.getAll();
      setDanhSachDanhMuc(duLieuDanhMuc || []);
    } catch (loi) {
      console.error('Load categories error:', loi);
      setDanhSachDanhMuc([]);
    }
  };

  const taiSanPham = async () => {
    try {
      setDangTai(true);
      const thamSo = { page: 1, limit: 24 };
      if (danhMucDangChon) {
        thamSo.category = danhMucDangChon;
      }
      if (tuKhoaTimKiem.trim()) {
        thamSo.search = tuKhoaTimKiem.trim();
      }

      const duLieuSanPham = await productsAPI.getAll(thamSo);
      setDanhSachSanPham(duLieuSanPham.products || []);
    } catch (loi) {
      console.error('Load product list error:', loi);
      setDanhSachSanPham([]);
    } finally {
      setDangTai(false);
    }
  };

  const xoaBoLoc = () => {
    setDanhMucDangChon('');
    setTenDanhMucDangChon('');
    setTuKhoaTimKiem('');
    setTimeout(taiSanPham, 0);
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.toolbar, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <View style={styles.searchRow}>
          <TextInput
            value={tuKhoaTimKiem}
            onChangeText={setTuKhoaTimKiem}
            onSubmitEditing={taiSanPham}
            placeholder="Tìm kiếm theo tên sản phẩm"
            placeholderTextColor={colors.textMuted}
            style={[
              styles.searchInput,
              {
                backgroundColor: colors.background,
                borderColor: colors.border,
                color: colors.text,
              },
            ]}
          />
          <TouchableOpacity style={[styles.searchButton, { backgroundColor: colors.primary }]} onPress={taiSanPham}>
            <Text style={[styles.searchButtonText, { color: colors.primaryText }]}>Tìm</Text>
          </TouchableOpacity>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterList}>
          <TouchableOpacity
            onPress={xoaBoLoc}
            style={[
              styles.filterChip,
              {
                backgroundColor: !danhMucDangChon ? colors.primary : colors.surfaceAlt,
                borderColor: colors.border,
              },
            ]}
          >
            <Text style={{ color: !danhMucDangChon ? colors.primaryText : colors.text }}>Tất cả</Text>
          </TouchableOpacity>

          {danhSachDanhMuc.map((danhMuc) => {
            const dangChon = danhMucDangChon === danhMuc._id;
            return (
              <TouchableOpacity
                key={danhMuc._id}
                onPress={() => {
                  setDanhMucDangChon(danhMuc._id);
                  setTenDanhMucDangChon(danhMuc.name);
                }}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: dangChon ? colors.primary : colors.surfaceAlt,
                    borderColor: colors.border,
                  },
                ]}
              >
                <Text style={{ color: dangChon ? colors.primaryText : colors.text }}>{danhMuc.name}</Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.heading, { color: colors.text }]}>
          {tenDanhMucDangChon ? `Danh mục: ${tenDanhMucDangChon}` : 'Tất cả sản phẩm'}
        </Text>
        <Text style={[styles.subHeading, { color: colors.textMuted }]}>
          Hiện thị {danhSachSanPham.length} sản phẩm
        </Text>

        {dangTai ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color={colors.primary} />
            <Text style={[styles.centerText, { color: colors.text }]}>Đang tải sản phẩm...</Text>
          </View>
        ) : danhSachSanPham.length > 0 ? (
          <View style={styles.grid}>
            {danhSachSanPham.map((sanPham) => (
              <ProductCard
                key={sanPham._id}
                product={sanPham}
                onPress={() => navigation.navigate('ProductDetail', { productId: sanPham._id })}
              />
            ))}
          </View>
        ) : (
          <View style={styles.centerBox}>
            <Text style={[styles.centerText, { color: colors.text }]}>Không tìm thấy sản phẩm phù hợp.</Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  toolbar: {
    borderBottomWidth: 1,
    padding: 16,
  },
  searchRow: {
    flexDirection: 'row',
    gap: 10,
  },
  searchInput: {
    flex: 1,
    height: 42,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
  },
  searchButton: {
    borderRadius: 10,
    paddingHorizontal: 18,
    justifyContent: 'center',
    alignItems: 'center',
  },
  searchButtonText: {
    fontWeight: '600',
  },
  filterList: {
    paddingTop: 14,
    paddingBottom: 2,
  },
  filterChip: {
    marginRight: 10,
    borderWidth: 1,
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  content: {
    width: '100%',
    maxWidth: 1180,
    alignSelf: 'center',
    padding: 16,
    paddingBottom: 30,
  },
  heading: {
    fontSize: 22,
    fontWeight: '700',
  },
  subHeading: {
    marginTop: 6,
    marginBottom: 18,
    fontSize: 14,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  centerBox: {
    paddingVertical: 60,
    alignItems: 'center',
  },
  centerText: {
    marginTop: 12,
    fontSize: 15,
  },
});

export default ProductListScreen;
