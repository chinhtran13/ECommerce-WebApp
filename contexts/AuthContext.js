import React, { createContext, useState, useContext, useEffect } from 'react';
import boNhoLuuTru from '../services/localStorage';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [daDangNhap, setDaDangNhap] = useState(false);
  const [nguoiDung, setNguoiDung] = useState(null);
  const [dangTaiTaiKhoan, setDangTaiTaiKhoan] = useState(true);

  useEffect(() => {
    kiemTraDangNhap();
  }, []);

  const kiemTraDangNhap = async () => {
    try {
      const token = await boNhoLuuTru.getItem('token');
      const duLieuNguoiDung = await boNhoLuuTru.getItem('user');

      if (token && duLieuNguoiDung) {
        setDaDangNhap(true);
        setNguoiDung(JSON.parse(duLieuNguoiDung));
      } else {
        setDaDangNhap(false);
        setNguoiDung(null);
      }
    } catch (loi) {
      console.error('Check auth error:', loi);
      setDaDangNhap(false);
      setNguoiDung(null);
    } finally {
      setDangTaiTaiKhoan(false);
    }
  };

  const dangNhap = async (token, duLieuNguoiDung) => {
    try {
      await boNhoLuuTru.setItem('token', token);
      await boNhoLuuTru.setItem('user', JSON.stringify(duLieuNguoiDung));
      setDaDangNhap(true);
      setNguoiDung(duLieuNguoiDung);
    } catch (loi) {
      console.error('Login error:', loi);
    }
  };

  const dangXuat = async () => {
    try {
      await boNhoLuuTru.removeItem('token');
      await boNhoLuuTru.removeItem('user');
      setDaDangNhap(false);
      setNguoiDung(null);
    } catch (loi) {
      console.error('Logout error:', loi);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        daDangNhap,
        nguoiDung,
        dangTaiTaiKhoan,
        dangNhap,
        dangXuat,
        kiemTraDangNhap,
        isLoggedIn: daDangNhap,
        user: nguoiDung,
        loading: dangTaiTaiKhoan,
        login: dangNhap,
        logout: dangXuat,
        checkAuth: kiemTraDangNhap,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const nguCanhXacThuc = useContext(AuthContext);
  if (!nguCanhXacThuc) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return nguCanhXacThuc;
};

export default AuthContext;
