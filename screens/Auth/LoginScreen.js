import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { authAPI } from '../../api';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';

const LoginScreen = ({ navigation }) => {
  const { colors } = useTheme();
  const { dangNhap } = useAuth();
  const [email, setEmail] = useState('');
  const [matKhau, setMatKhau] = useState('');
  const [dangXuLy, setDangXuLy] = useState(false);

  const xuLyDangNhap = async () => {
    if (!email.trim() || !matKhau.trim()) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập email và mật khẩu.');
      return;
    }

    try {
      setDangXuLy(true);
      const duLieuDangNhap = await authAPI.login(email.trim(), matKhau);
      await dangNhap(duLieuDangNhap.token, duLieuDangNhap.user);
      navigation.reset({
        index: 0,
        routes: [{ name: 'Home' }],
      });
    } catch (loi) {
      console.error('Login error:', loi);
      Alert.alert('Đăng nhập thất bại', 'Email hoặc mật khẩu không đúng.');
    } finally {
      setDangXuLy(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.logo, { color: colors.primary }]}>E-Shop</Text>
        <Text style={[styles.title, { color: colors.text }]}>Đăng nhập</Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          Đăng nhập để xem giỏ hàng và theo dõi đơn hàng của bạn.
        </Text>

        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="Email"
          placeholderTextColor={colors.textMuted}
          keyboardType="email-address"
          autoCapitalize="none"
          style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]}
        />
        <TextInput
          value={matKhau}
          onChangeText={setMatKhau}
          placeholder="Mật khẩu"
          placeholderTextColor={colors.textMuted}
          secureTextEntry
          style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]}
        />

        <TouchableOpacity
          onPress={xuLyDangNhap}
          disabled={dangXuLy}
          style={[styles.button, { backgroundColor: colors.primary }, dangXuLy && styles.buttonDisabled]}
        >
          <Text style={[styles.buttonText, { color: colors.primaryText }]}>
            {dangXuLy ? 'Đang xử lý...' : 'Đăng nhập'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('Register')}>
          <Text style={[styles.link, { color: colors.primary }]}>Chưa có tài khoản? Đăng ký</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    borderWidth: 1,
    borderRadius: 18,
    padding: 24,
  },
  logo: {
    fontSize: 30,
    fontWeight: '700',
    textAlign: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 14,
  },
  subtitle: {
    textAlign: 'center',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 10,
    marginBottom: 22,
  },
  input: {
    height: 46,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    marginBottom: 14,
  },
  button: {
    height: 46,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 4,
  },
  buttonDisabled: {
    opacity: 0.7,
  },
  buttonText: {
    fontSize: 15,
    fontWeight: '700',
  },
  link: {
    marginTop: 16,
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '600',
  },
});

export default LoginScreen;
