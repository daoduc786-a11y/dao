# Delivery App MVP

Hệ thống ứng dụng giao hàng đa nền tảng (Delivery App) như video YouTube: https://www.youtube.com/watch?v=jgSM6SAsTiE

## Cấu trúc dự án

```
c:\dao\
├── backend/              # Backend API (Node.js + Express + SQLite)
├── customer-app/         # Ứng dụng khách hàng (React Native/Expo)
├── driver-app/          # Ứng dụng tài xế (React Native/Expo)
└── SPEC.md              # Tài liệu đặc tả
```

## Cách chạy

### 1. Chạy Backend
```bash
cd backend
npm start
```
Backend chạy tại: http://localhost:3000

### 2. Chạy Ứng dụng Khách hàng
```bash
cd customer-app
npx expo start
```

### 3. Chạy Ứng dụng Tài xế
```bash
cd driver-app
npx expo start
```

## Tính năng

### Khách hàng
- Đăng nhập/đăng ký tài khoản
- Tạo đơn hàng với nhiều sản phẩm
- Theo dõi trạng thái đơn hàng
- Xem lịch sử đơn hàng
- Theo dõi vị trí tài xế (map)
- Liên hệ tài xế

### Tài xế
- Đăng nhập/đăng ký
- Bật/tắt trạng thái online
- Xem đơn hàng khả dụng
- Nhận đơn hàng
- Cập nhật trạng thái giao hàng
- Thống kê thu nhập
- Chỉ đường đến điểm giao

## Công nghệ sử dụng

- **Backend:** Node.js, Express, SQLite, Socket.io, JWT
- **Mobile:** React Native, Expo, React Navigation
- **API:** RESTful API + Socket.io real-time

## Lưu ý

- Cần cài đặt Node.js 18+
- Expo Go để chạy app trên điện thoại
- API URL mặc định: http://10.0.2.2:3000 (Android emulator)
