# Việc của reviewer: soi repo

Khi được bảo soi repo: làm đúng file này, không hỏi lại.

## Phạm vi
- Mọi file trong repo, trừ `data/`, `node_modules/`, backups. Vùng nhạy cảm trước: tiền, tồn, đồng bộ, gộp 409, chốt sổ, xác thực.
- Không tính các mục đã quyết trong `docs/review.md` §5, §5b, Lịch sử Auditor, trừ khi có bằng chứng mới.

## Cách soi
- Đọc từng dòng theo nghĩa; kiểm lại trước khi báo; P1/P2 phải tự phản biện.
- Trước khi kết luận code chết/thừa: grep cả tên dựng động (`'#i-'+tên`, template string, `svg('tên')`, id dùng làm anchor trong `tests/`).
- Được chạy mọi lệnh cần để kiểm (lint, test, sim, đọc git, chạy thử) và được phá thử (mutation), NHƯNG trên BẢN SAO: copy repo ra `G:\quan-ly-kho-tam\<YYYY-MM-DD>\soi-ban-sao\`, không phá thử trong repo thật.

## Ranh giới duy nhất: SOI, KHÔNG ĐỤNG
Không sửa, không xóa, không commit, không push, không gắn thẻ, không deploy; không chạm `data/`, backups, `auth.db`, hub 192.168.2.46, thiết bị, remote GitHub. Chỉ ghi file vào `G:\quan-ly-kho-tam\<YYYY-MM-DD>\` (thư mục con theo ngày).

## Báo cáo
- Mỗi phát hiện: `ID | mức | file:dòng | mô tả | cách tái hiện | đề xuất`. Mức: P1 mất/sai dữ liệu, tiền, tồn, xác thực; P2 sai chức năng/vận hành; P3 nhỏ.
- File `G:\quan-ly-kho-tam\<YYYY-MM-DD>\bao-cao-soi-repo.md`, đầy đủ nhưng ngắn gọn, không giới hạn số dòng: HEAD, phát hiện, bảng file đã đọc (đủ/một phần), điều chưa kiểm và lý do, kết luận.
- Cuối phiên ghi tiến độ vào `G:\quan-ly-kho-tam\<YYYY-MM-DD>\soi-repo-tien-do.md`; phiên sau đọc file mới nhất cùng tên ở các thư mục ngày để nối tiếp.
