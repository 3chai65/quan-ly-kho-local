# Kiểm WebKit tự động (Playwright WebKit) — CHỈ chạy trên macOS
Không chạy trên Windows/CI. Chạy từ bản trong repo này (không dùng bản `~/kho-tam/kiem-webkit` cũ). Cài một lần: `cd tools/kiem-webkit && npm i && npx playwright install webkit` (node_modules không commit).
- `node do-bo-cuc.mjs`: 1113x700 và 1280x720; Bán lẻ, Thuốc chén, Nhập hàng, Kho tồn, Lịch sử nhập/bán × trống/đang thêm/thường/đang sửa. Đo tràn ngang, nút vượt khung, căn phải ô nhập ≤2 px so với dòng thường, chip đè ô. Exit 1 nếu có LỖI. Ảnh + txt ghi vào $OUT (mặc định ~/kho-tam).
- `node do-ram.mjs`: 10 lần tải lại + 10 lần chuyển tab (CHO=60 giây mỗi lần), để yên YEN=10 phút; ghi phys_footprint của WebContent (lệnh footprint, chỉ có trên macOS).
Server thử: cổng 18787, DATA_DIR tạm trong os.tmpdir() (xóa khi xong), thiết bị chủ qua QLK_SETUP_CODE. Không chạm dữ liệu thật. Mã app lấy từ gốc repo (../../server.js).
