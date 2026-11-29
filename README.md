# Finance Assistant

Ứng dụng ghi thu chi cá nhân, chạy trên điện thoại như app (PWA), dữ liệu lưu ngay trên máy.

## Chạy thử

```bash
npm install
npm run dev      # mở http://localhost:5173
npm run build    # bản chạy thật trong thư mục dist/
```

Khi đưa lên đường dẫn con (ví dụ GitHub Pages), build với `BASE_PATH=/tro-ly-tai-chinh/ npm run build`.

## Công nghệ

React + TypeScript + Vite, Tailwind CSS, Dexie (IndexedDB), vite-plugin-pwa.

## Tiến độ

- [x] Giai đoạn 1: nhập thu chi, sổ theo ngày, sửa/xóa, quản lý danh mục, 5 màu giao diện
- [x] Giai đoạn 2: báo cáo tuần/tháng/năm, lịch
- [x] Giai đoạn 3: offline hoàn chỉnh, sao lưu/khôi phục, đưa lên GitHub Pages
- [x] Giai đoạn 4: bộ icon minh họa (Fluent Emoji 3D, MIT), kiểm thử, phát hành
