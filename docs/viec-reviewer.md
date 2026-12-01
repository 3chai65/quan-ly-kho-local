# Việc của reviewer: soi repo (đọc từng file, từng dòng)

Khi được bảo "đọc docs/viec-reviewer.md": làm đúng file này, không hỏi lại. Không sửa mã, không commit, không deploy.

## 1. Phạm vi
- Mọi file thuộc repo (git ls-files): server.js, auth.js, pwa.js, close.js, src/*, tests/*, scripts/*, tools/*, docs/*, README, CHANGELOG, CLAUDE.md, AGENTS.md, cấu hình.
- Bỏ: data/, backups, node_modules, file sinh ra.
- Thứ tự: vùng nhạy cảm trước (tiền, tồn, đồng bộ, gộp 409, chốt sổ, xác thực), rồi phần còn lại.

## 2. Cách soi (khắt khe)
- Đọc THEO NGHĨA từng dòng, không chỉ rà tĩnh/grep. File nào chưa đọc hết thì ghi rõ "đọc dòng a–b / N", không viết "không có lỗi".
- Tìm: bug, race, trường hợp biên (rỗng, âm, 0, số lớn, Unicode, múi giờ, làm tròn), mất dữ liệu/tiền/tồn, lỗ hổng xác thực/quyền/bảo mật, code thừa, code chết, trùng lặp, điểm yếu vận hành (log, backup, giới hạn, lỗi im lặng), test yếu (chỉ so chuỗi, không bắt lỗi thật), tài liệu sai so với mã.
- Mỗi phát hiện phải KIỂM LẠI trước khi báo (đọc lại chỗ gọi, grep nơi dùng, chạy/đọc test liên quan). P1/P2 phải tự phản biện: nêu lý do nó KHÔNG phải lỗi giả rồi mới giữ.
- Không bịa file:dòng. Không có quyền chạy lệnh thì ghi rõ điều gì chưa chạy.
- Trước khi kết luận code chết/thừa: grep cả tên dựng động ('#i-'+tên, template string, svg('tên'), id dùng làm anchor trong tests/); chỉ báo khi đã loại hết các khả năng đó.

## 3. Đã quyết, không tính mới
- docs/review.md §5 (đã quyết KHÔNG làm) và §5b (chờ gộp), docs/review.md "Lịch sử Auditor". Chỉ báo lại nếu có BẰNG CHỨNG MỚI mâu thuẫn quyết định đó.

## 4. Mỗi phát hiện ghi
`ID | mức | file:dòng | mô tả | cách tái hiện | đề xuất 1 dòng`
Mức: P1 = mất/sai dữ liệu, tiền, tồn, hoặc xác thực; P2 = sai chức năng/gây lỗi vận hành; P3 = nhỏ, code thừa/chết, tài liệu.

## 5. Kết quả
Một file .md đặt ở `G:\quan-ly-kho-tam\bao-cao-<YYYY-MM-DD>-soi-repo.md` (không đặt trong repo), gồm:
1. Tóm tắt ≤ 10 dòng: HEAD, số phát hiện theo mức, điều đáng lo nhất.
2. Bảng phát hiện mới.
3. Bảng file đã đọc: file | số dòng | đã đọc đủ? | ghi chú.
4. Chưa kiểm được và lý do.
5. Kết luận: có chặn triển khai không (chỉ khi có P1/P2), nêu rõ giới hạn của báo cáo.
Cuối cùng trả lời chat: đường dẫn file báo cáo + tóm tắt ≤ 5 dòng.

## 6. Phiên bị giới hạn bước
- Đầu phiên đọc G:\quan-ly-kho-tam\soi-repo-tien-do.md và ket-qua-test-*.txt mới nhất; chỉ soi phần chưa đọc, không đọc lại phần đã ĐỦ.
- Ở 5 bước cuối PHẢI cập nhật file tiến độ (dòng đã đọc, ứng viên mới) rồi dừng.
- Báo cáo cuối gộp từ các phiên (tiến độ + phát hiện đã kiểm), không báo lại mục đã có.
- Chỉ báo code chết/thừa sau khi grep cả tên dựng động (xem mục 2).
