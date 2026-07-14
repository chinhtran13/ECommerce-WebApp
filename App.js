import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Image,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
  useWindowDimensions,
} from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { cartAPI, categoriesAPI, productsAPI } from './api';
import ProductCard from './components/ProductCard';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ThemeProvider, useTheme } from './contexts/ThemeContext';
import CartScreen from './screens/Cart/CartScreen';
import CheckoutScreen from './screens/Checkout/CheckoutScreen';
import LoginScreen from './screens/Auth/LoginScreen';
import RegisterScreen from './screens/Auth/RegisterScreen';
import OrderDetailScreen from './screens/Orders/OrderDetailScreen';
import ProductListScreen from './screens/Products/ProductListScreen';
import ProfileScreen from './screens/Profile/ProfileScreen';

const BoDieuHuong = createNativeStackNavigator();

const dinhDangGia = (gia) =>
  new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(Number(gia) || 0);

const Header = ({ navigation, soLuongGioHang, tuKhoaTimKiem, setTuKhoaTimKiem, xuLyTimKiem }) => {
  const { colors } = useTheme();
  const { daDangNhap } = useAuth();

  return (
    <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
      <View style={styles.headerInner}>
        <TouchableOpacity onPress={() => navigation.navigate('Home')}>
          <Text style={[styles.logo, { color: colors.primary }]}>E-Shop</Text>
          <Text style={[styles.logoSub, { color: colors.textMuted }]}>Web app bán hàng</Text>
        </TouchableOpacity>

        <View style={styles.searchWrap}>
          <TextInput
            value={tuKhoaTimKiem}
            onChangeText={setTuKhoaTimKiem}
            onSubmitEditing={xuLyTimKiem}
            placeholder="Tìm sản phẩm..."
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
          <TouchableOpacity style={[styles.searchButton, { backgroundColor: colors.primary }]} onPress={xuLyTimKiem}>
            <Text style={[styles.searchButtonText, { color: colors.primaryText }]}>Tìm</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity
            style={[styles.headerAction, { borderColor: colors.border }]}
            onPress={() => navigation.navigate('Cart')}
          >
            <Text style={[styles.headerActionText, { color: colors.text }]}>Giỏ hàng ({soLuongGioHang})</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.headerAction, { borderColor: colors.border }]}
            onPress={() => navigation.navigate(daDangNhap ? 'Profile' : 'Login')}
          >
            <Text style={[styles.headerActionText, { color: colors.text }]}>
              {daDangNhap ? 'Tài khoản' : 'Đăng nhập'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const TheDanhMuc = ({ danhMuc, onPress }) => {
  const { colors } = useTheme();

  return (
    <TouchableOpacity
      style={[styles.categoryCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
      onPress={onPress}
    >
      <View style={[styles.categoryIcon, { backgroundColor: colors.accentSoft }]}>
        <Text style={[styles.categoryIconText, { color: colors.primary }]}>{danhMuc.shortName}</Text>
      </View>
      <Text style={[styles.categoryName, { color: colors.text }]} numberOfLines={1}>
        {danhMuc.name}
      </Text>
    </TouchableOpacity>
  );
};

function HomeScreen({ navigation }) {
  const { colors } = useTheme();
  const [tuKhoaTimKiem, setTuKhoaTimKiem] = useState('');
  const [dangTai, setDangTai] = useState(true);
  const [soLuongGioHang, setSoLuongGioHang] = useState(0);
  const [sanPhamNoiBat, setSanPhamNoiBat] = useState([]);
  const [sanPhamMoi, setSanPhamMoi] = useState([]);
  const [danhSachDanhMuc, setDanhSachDanhMuc] = useState([]);

  useEffect(() => {
    taiDuLieuTrangChu();
    taiSoLuongGioHang();
  }, []);

  const taiSoLuongGioHang = async () => {
    try {
      const gioHang = await cartAPI.getCart();
      const tongSoLuong = (gioHang.items || []).reduce((tong, mucHang) => tong + mucHang.quantity, 0);
      setSoLuongGioHang(tongSoLuong);
    } catch (loi) {
      setSoLuongGioHang(0);
    }
  };

  const taiDuLieuTrangChu = async () => {
    try {
      setDangTai(true);
      const [duLieuSanPham, duLieuNoiBat, duLieuDanhMuc] = await Promise.all([
        productsAPI.getAll({ page: 1, limit: 8 }),
        productsAPI.getFeatured(),
        categoriesAPI.getAll(),
      ]);

      setSanPhamMoi(duLieuSanPham.products || []);
      setSanPhamNoiBat((duLieuNoiBat || []).slice(0, 4));
      setDanhSachDanhMuc(
        (duLieuDanhMuc || []).map((danhMuc) => ({
          id: danhMuc._id,
          name: danhMuc.name,
          shortName: (danhMuc.name || 'DM').slice(0, 2).toUpperCase(),
        }))
      );
    } catch (loi) {
      console.error('Load home data error:', loi);
      setSanPhamMoi([]);
      setSanPhamNoiBat([]);
      setDanhSachDanhMuc([]);
    } finally {
      setDangTai(false);
    }
  };

  const xuLyTimKiem = () => {
    navigation.navigate('Products', {
      search: tuKhoaTimKiem.trim(),
    });
  };

  if (dangTai) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.text }]}>Đang tải dữ liệu...</Text>
      </View>
    );
  }

  return (
    <View style={[styles.screen, { backgroundColor: colors.background }]}>
      <Header
        navigation={navigation}
        soLuongGioHang={soLuongGioHang}
        tuKhoaTimKiem={tuKhoaTimKiem}
        setTuKhoaTimKiem={setTuKhoaTimKiem}
        xuLyTimKiem={xuLyTimKiem}
      />

      <ScrollView refreshControl={<RefreshControl refreshing={dangTai} onRefresh={taiDuLieuTrangChu} />}>
        <View style={styles.pageWrap}>
          <View style={[styles.heroCard, { backgroundColor: colors.primary }]}>
            <Text style={styles.heroTitle}>Đồ Án Web App Bán Hàng</Text>
            <Text style={styles.heroText}>
              Giao diện đơn giản, có danh mục, giỏ hàng, đăng nhập và đặt hàng cơ bản.
            </Text>
            <TouchableOpacity
              style={[styles.heroButton, { backgroundColor: colors.primaryText }]}
              onPress={() => navigation.navigate('Products')}
            >
              <Text style={[styles.heroButtonText, { color: colors.primary }]}>Xem sản phẩm</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Danh mục</Text>
          </View>
          <FlatList
            horizontal
            data={danhSachDanhMuc}
            keyExtractor={(muc) => muc.id}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryList}
            renderItem={({ item }) => (
              <TheDanhMuc
                danhMuc={item}
                onPress={() =>
                  navigation.navigate('Products', {
                    category: item.id,
                    categoryName: item.name,
                  })
                }
              />
            )}
          />

          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Sản phẩm nổi bật</Text>
          </View>
          <View style={styles.grid}>
            {sanPhamNoiBat.length > 0 ? (
              sanPhamNoiBat.map((sanPham) => (
                <ProductCard
                  key={sanPham._id}
                  product={sanPham}
                  onPress={() => navigation.navigate('ProductDetail', { productId: sanPham._id })}
                />
              ))
            ) : (
              <Text style={[styles.emptyText, { color: colors.textMuted }]}>Chưa có dữ liệu nổi bật.</Text>
            )}
          </View>

          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.text }]}>Sản phẩm mới</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Products')}>
              <Text style={[styles.linkText, { color: colors.primary }]}>Xem tất cả</Text>
            </TouchableOpacity>
          </View>
          <View style={styles.grid}>
            {sanPhamMoi.map((sanPham) => (
              <ProductCard
                key={sanPham._id}
                product={sanPham}
                onPress={() => navigation.navigate('ProductDetail', { productId: sanPham._id })}
              />
            ))}
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function ProductDetailScreen({ route, navigation }) {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const [dangTai, setDangTai] = useState(true);
  const [chiTietSanPham, setChiTietSanPham] = useState(null);
  const giaoDienRong = width >= 900;

  useEffect(() => {
    const taiChiTietSanPham = async () => {
      try {
        setDangTai(true);
        const duLieuSanPham = await productsAPI.getById(route.params.productId);
        setChiTietSanPham(duLieuSanPham);
      } catch (loi) {
        console.error('Load product detail error:', loi);
        setChiTietSanPham(null);
      } finally {
        setDangTai(false);
      }
    };

    taiChiTietSanPham();
  }, [route.params.productId]);

  const themVaoGio = async () => {
    try {
      await cartAPI.addToCart(chiTietSanPham._id, 1);
      Alert.alert('Thành công', 'Đã thêm sản phẩm vào giỏ hàng.');
    } catch (loi) {
      if (loi.response?.status === 401) {
        Alert.alert('Cần đăng nhập', 'Vui lòng đăng nhập để thêm sản phẩm vào giỏ hàng.');
        navigation.navigate('Login');
        return;
      }

      Alert.alert('Có lỗi', 'Không thể thêm sản phẩm vào giỏ hàng.');
    }
  };

  if (dangTai) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={[styles.loadingText, { color: colors.text }]}>Đang tải sản phẩm...</Text>
      </View>
    );
  }

  if (!chiTietSanPham) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <Text style={[styles.loadingText, { color: colors.text }]}>Không tìm thấy sản phẩm.</Text>
      </View>
    );
  }

  return (
    <ScrollView style={[styles.screen, { backgroundColor: colors.background }]}>
      <View style={[styles.detailWrap, giaoDienRong && styles.detailWrapWide]}>
        <Image
          source={{ uri: chiTietSanPham.images?.[0] || 'https://via.placeholder.com/400x300?text=Product' }}
          style={[styles.detailImage, giaoDienRong && styles.detailImageWide]}
        />
        <View style={[styles.detailInfo, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.detailName, { color: colors.text }]}>{chiTietSanPham.name}</Text>
          <Text style={[styles.detailBrand, { color: colors.textMuted }]}>
            Thuong hieu: {chiTietSanPham.brand || 'Đang cập nhật'}
          </Text>
          <Text style={[styles.detailPrice, { color: colors.primary }]}>{dinhDangGia(chiTietSanPham.price)}</Text>
          <Text style={[styles.detailDesc, { color: colors.textMuted }]}>
            {chiTietSanPham.description || 'Sản phẩm chưa có mô tả chi tiết.'}
          </Text>

          <View style={styles.detailMeta}>
            <Text style={[styles.detailMetaText, { color: colors.text }]}>Tồn kho: {chiTietSanPham.stock || 0}</Text>
            <Text style={[styles.detailMetaText, { color: colors.text }]}>
              Danh gia: {chiTietSanPham.rating ? chiTietSanPham.rating.toFixed(1) : '0.0'}
            </Text>
          </View>

          <View style={styles.detailActions}>
            <TouchableOpacity
              style={[styles.primaryButton, { backgroundColor: colors.primary }]}
              onPress={themVaoGio}
            >
              <Text style={[styles.primaryButtonText, { color: colors.primaryText }]}>Thêm vào giỏ</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.secondaryButton, { borderColor: colors.border }]}
              onPress={() => navigation.navigate('Products')}
            >
              <Text style={[styles.secondaryButtonText, { color: colors.text }]}>Quay lại danh sách</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const linking = {
  prefixes: [],
  config: {
    screens: {
      Home: '',
      Products: 'products',
      ProductDetail: 'product/:productId',
      Login: 'login',
      Register: 'register',
      Cart: 'cart',
      Profile: 'profile',
      OrderDetail: 'order/:id',
      Checkout: 'checkout',
    },
  },
};

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <NavigationContainer linking={linking}>
          <BoDieuHuong.Navigator
            initialRouteName="Home"
            screenOptions={{
              headerStyle: { backgroundColor: '#ffffff' },
              headerTitleStyle: { fontWeight: '600' },
              headerTintColor: '#111827',
            }}
          >
            <BoDieuHuong.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
            <BoDieuHuong.Screen name="Products" component={ProductListScreen} options={{ title: 'Danh sach san pham' }} />
            <BoDieuHuong.Screen name="ProductDetail" component={ProductDetailScreen} options={{ title: 'Chi tiet san pham' }} />
            <BoDieuHuong.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
            <BoDieuHuong.Screen name="Register" component={RegisterScreen} options={{ headerShown: false }} />
            <BoDieuHuong.Screen name="Cart" component={CartScreen} options={{ title: 'Gio hang' }} />
            <BoDieuHuong.Screen name="Profile" component={ProfileScreen} options={{ title: 'Tai khoan' }} />
            <BoDieuHuong.Screen name="OrderDetail" component={OrderDetailScreen} options={{ title: 'Chi tiet don hang' }} />
            <BoDieuHuong.Screen name="Checkout" component={CheckoutScreen} options={{ title: 'Thanh toan' }} />
          </BoDieuHuong.Navigator>
        </NavigationContainer>
      </AuthProvider>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 15,
  },
  header: {
    borderBottomWidth: 1,
  },
  headerInner: {
    width: '100%',
    maxWidth: 1180,
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    flexWrap: 'wrap',
  },
  logo: {
    fontSize: 24,
    fontWeight: '700',
  },
  logoSub: {
    fontSize: 12,
    marginTop: 2,
  },
  searchWrap: {
    flex: 1,
    minWidth: 260,
    flexDirection: 'row',
    gap: 10,
  },
  searchInput: {
    flex: 1,
    height: 42,
    borderRadius: 10,
    borderWidth: 1,
    paddingHorizontal: 14,
  },
  searchButton: {
    height: 42,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 18,
  },
  searchButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  headerActions: {
    flexDirection: 'row',
    gap: 10,
  },
  headerAction: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
  },
  headerActionText: {
    fontSize: 14,
    fontWeight: '500',
  },
  pageWrap: {
    width: '100%',
    maxWidth: 1180,
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingBottom: 28,
  },
  heroCard: {
    borderRadius: 18,
    padding: 24,
    marginTop: 20,
  },
  heroTitle: {
    color: '#ffffff',
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 10,
  },
  heroText: {
    color: '#fff7f7',
    fontSize: 15,
    lineHeight: 22,
    maxWidth: 540,
  },
  heroButton: {
    alignSelf: 'flex-start',
    marginTop: 18,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 10,
  },
  heroButtonText: {
    fontSize: 14,
    fontWeight: '700',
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
  linkText: {
    fontSize: 14,
    fontWeight: '600',
  },
  categoryList: {
    paddingBottom: 4,
  },
  categoryCard: {
    width: 110,
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginRight: 12,
    alignItems: 'center',
  },
  categoryIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  categoryIconText: {
    fontSize: 15,
    fontWeight: '700',
  },
  categoryName: {
    fontSize: 13,
    fontWeight: '500',
    textAlign: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  emptyText: {
    fontSize: 14,
  },
  detailWrap: {
    width: '100%',
    maxWidth: 1100,
    alignSelf: 'center',
    padding: 16,
  },
  detailWrapWide: {
    flexDirection: 'row',
    gap: 24,
    alignItems: 'flex-start',
  },
  detailImage: {
    width: '100%',
    height: 320,
    borderRadius: 18,
    backgroundColor: '#f3f4f6',
  },
  detailImageWide: {
    width: '48%',
    height: 420,
  },
  detailInfo: {
    marginTop: 16,
    borderWidth: 1,
    borderRadius: 18,
    padding: 20,
  },
  detailName: {
    fontSize: 26,
    fontWeight: '700',
    marginBottom: 10,
  },
  detailBrand: {
    fontSize: 14,
    marginBottom: 12,
  },
  detailPrice: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 14,
  },
  detailDesc: {
    fontSize: 15,
    lineHeight: 23,
  },
  detailMeta: {
    marginTop: 18,
    gap: 8,
  },
  detailMetaText: {
    fontSize: 14,
  },
  detailActions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 20,
  },
  primaryButton: {
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: 10,
  },
  primaryButtonText: {
    fontSize: 14,
    fontWeight: '700',
  },
  secondaryButton: {
    paddingHorizontal: 18,
    paddingVertical: 13,
    borderRadius: 10,
    borderWidth: 1,
  },
  secondaryButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
