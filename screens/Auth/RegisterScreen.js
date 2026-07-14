import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { authAPI } from '../../api';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';

const RegisterScreen = ({ navigation }) => {
  const { colors } = useTheme();
  const { dangNhap } = useAuth();
  const [hoTen, setHoTen] = useState('');
  const [email, setEmail] = useState('');
  const [matKhau, setMatKhau] = useState('');
  const [nhapLaiMatKhau, setNhapLaiMatKhau] = useState('');
  const [dangXuLy, setDangXuLy] = useState(false);

  const xuLyDangKy = async () => {
    if (!hoTen.trim() || !email.trim() || !matKhau || !nhapLaiMatKhau) {
      Alert.alert('Thiếu thông tin', 'Vui lòng nhập đầy đủ các trường.');
      return;
    }

    if (matKhau !== nhapLaiMatKhau) {
      Alert.alert('Mật khẩu chưa khớp', 'Vui lòng kiểm tra lại mật khẩu xác nhận.');
      return;
    }

    if (matKhau.length < 6) {
      Alert.alert('Mật khẩu quá ngắn', 'Mật khẩu cần có ít nhất 6 ký tự.');
      return;
    }

    try {
      setDangXuLy(true);
      const duLieuDangKy = await authAPI.register({
        fullName: hoTen.trim(),
        email: email.trim(),
        password: matKhau,
      });

      await dangNhap(duLieuDangKy.token, duLieuDangKy.user);
      navigation.reset({
        index: 0,
        routes: [{ name: 'Home' }],
      });
    } catch (loi) {
      console.error('Register error:', loi);
      Alert.alert('Đăng ký thất bại', 'Email có thể đã tồn tại hoặc máy chủ đang lỗi.');
    } finally {
      setDangXuLy(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={[styles.container, { backgroundColor: colors.background }]}>
      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <Text style={[styles.logo, { color: colors.primary }]}>E-Shop</Text>
        <Text style={[styles.title, { color: colors.text }]}>Tạo tài khoản</Text>
        <Text style={[styles.subtitle, { color: colors.textMuted }]}>
          Tạo tài khoản để lưu giỏ hàng và đặt đơn thuận tiện hơn.
        </Text>

        <TextInput
          value={hoTen}
          onChangeText={setHoTen}
          placeholder="Họ và tên"
          placeholderTextColor={colors.textMuted}
          style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]}
        />
        <TextInput
          value={email}
          onChangeText={setEmail}
          placeholder="Email"
          placeholderTextColor={colors.textMuted}
          autoCapitalize="none"
          keyboardType="email-address"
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
        <TextInput
          value={nhapLaiMatKhau}
          onChangeText={setNhapLaiMatKhau}
          placeholder="Nhập lại mật khẩu"
          placeholderTextColor={colors.textMuted}
          secureTextEntry
          style={[styles.input, { backgroundColor: colors.background, borderColor: colors.border, color: colors.text }]}
        />

        <TouchableOpacity
          onPress={xuLyDangKy}
          disabled={dangXuLy}
          style={[styles.button, { backgroundColor: colors.primary }, dangXuLy && styles.buttonDisabled]}
        >
          <Text style={[styles.buttonText, { color: colors.primaryText }]}>
            {dangXuLy ? 'Đang xử lý...' : 'Đăng ký'}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate('Login')}>
          <Text style={[styles.link, { color: colors.primary }]}>Đã có tài khoản? Đăng nhập</Text>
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

export default RegisterScreen;
