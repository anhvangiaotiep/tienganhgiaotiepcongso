# Tiếng Anh công sở (bản động) — https://tienganhgiaotiepcongso.pages.dev
GitHub lưu mã nguồn, Cloudflare Pages chạy trang. GitHub Pages không chạy được phần động.

## 1. Tải lên GitHub
Giải nén, kéo toàn bộ file và 2 thư mục `functions`, `dict` vào repository, rồi Commit.

## 2. Cloudflare
1. **Workers & Pages**: tạo dự án Pages bằng **Connect to Git**, tên `tienganhcongso`, build command trống, output `/`. (Không dùng kiểu kéo thả file: phần động sẽ không chạy.)
2. **Storage & Databases → D1**: tạo database `tienganh`.
3. Dự án Pages → **Settings → Bindings → Add → D1 database**: Variable name `DB`, chọn `tienganh`.
4. **Settings → Variables and Secrets**: thêm Secret `ADMIN_KEY` = mật khẩu dài, khó đoán.
5. **Deployments → Retry deployment** (bắt buộc sau bước 3, 4). Bảng dữ liệu tự tạo.

## 3. Quản trị
Mở `/admin`, đăng nhập. Menu giống WordPress: Bài viết, Viết bài mới, Đăng ký học, Bảng điểm.
