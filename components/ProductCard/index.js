import React from 'react';
import { Image, StyleSheet, Text, TouchableOpacity, View, useWindowDimensions } from 'react-native';
import { useTheme } from '../../contexts/ThemeContext';

const dinhDangGia = (gia) =>
  new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
  }).format(Number(gia) || 0);

const ProductCard = ({ product, onPress }) => {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const doRongThe = width >= 1100 ? '23.5%' : width >= 760 ? '31.5%' : '48%';

  return (
    <TouchableOpacity
      onPress={onPress}
      style={[
        styles.card,
        {
          width: doRongThe,
          backgroundColor: colors.surface,
          borderColor: colors.border,
          shadowColor: colors.shadow,
        },
      ]}
    >
      <Image
        source={{ uri: product.images?.[0] || 'https://via.placeholder.com/300x220?text=Product' }}
        style={[styles.image, { backgroundColor: colors.surfaceAlt }]}
      />

      <View style={styles.body}>
        <Text numberOfLines={2} style={[styles.name, { color: colors.text }]}>
          {product.name}
        </Text>
        <Text style={[styles.brand, { color: colors.textMuted }]}>{product.brand || 'Khong ro thuong hieu'}</Text>
        <Text style={[styles.price, { color: colors.primary }]}>{dinhDangGia(product.price)}</Text>
        <Text style={[styles.stock, { color: product.stock > 0 ? colors.success : colors.danger }]}>
          {product.stock > 0 ? `Con ${product.stock} san pham` : 'Het hang'}
        </Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 16,
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06,
    shadowRadius: 14,
    elevation: 2,
  },
  image: {
    width: '100%',
    height: 170,
  },
  body: {
    padding: 14,
  },
  name: {
    fontSize: 15,
    fontWeight: '700',
    lineHeight: 21,
    marginBottom: 6,
  },
  brand: {
    fontSize: 12,
    marginBottom: 8,
  },
  price: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 8,
  },
  stock: {
    fontSize: 12,
  },
});

export default ProductCard;
