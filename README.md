# YÊN Paper & Card – All-in-One Event Ecosystem

> *"Lưu giữ khoảnh khắc, gửi trao lời yêu thương."*

## Hướng dẫn chạy website trên MacBook

Website sử dụng **Ruby (có sẵn trên macOS)** + **SQLite3 (có sẵn trên macOS)** cho Backend REST API và **React 18 + Chart.js + SheetJS** cho Frontend — **không cần cài đặt Node.js hay Xcode**.

### 1. Khởi tạo cơ sở dữ liệu (lần đầu hoặc khi muốn reset dữ liệu mẫu)
```bash
cd /Users/dominhnga/.gemini/antigravity/scratch/yen-paper-card
ruby db/init_db.rb
```

### 2. Chạy máy chủ
```bash
ruby server.rb
```
Mở trình duyệt (Safari / Chrome) và truy cập:
**http://localhost:3000**

### 3. Tài khoản đăng nhập kiểm thử (lưu trong `.env`)
- **Quản trị viên (Admin – xem Dashboard Tài chính, Chỉnh sửa Logo & Ảnh bìa 6 sản phẩm, B2B, Sự kiện):**
  - Email: xem `ADMIN_EMAIL` trong `.env` (mặc định `admin@yenpapercard.vn`)
  - Mật khẩu: xem `ADMIN_PASSWORD` trong `.env`
- **Chủ sự kiện (Host – chỉ xem sự kiện của mình, không xem được Dashboard Tài chính):**
  - Email: xem `HOST_EMAIL` trong `.env` (mặc định `chutiec@yenpapercard.vn`)
  - Mật khẩu: xem `HOST_PASSWORD` trong `.env`

### 4. Đường dẫn thiệp mời cá nhân hóa (RSVP không cần đăng nhập)
Ví dụ link thiệp mời demo cho khách mời:
`http://localhost:3000/invite/guest-demo-01`
