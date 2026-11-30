# Tự gộp khi 409 thật (việc AT, làm ở 2.40.7)
Trước 2.40.7: 409 → `cloudConflict()` hỏi OK = bỏ thay đổi máy này / Hủy = X-Force đè cả khối. Nay: 409 thật (máy khác ghi xen, `ownConflict` = '') → `mergeConflict()` tải H (hub), gộp L (máy này) lên H theo B, gửi với base mới. Không đổi API server. Nhánh 'self'/'landed' của 2.40.6 giữ nguyên.

## 1. B (bản gốc)
- B = bản hub đã khớp gần nhất: IndexedDB khóa `base` = `{u, s}` (s = chuỗi JSON). Đặt khi: pullState/takeServer áp bản hub, init (bản nhúng, hoặc bản máy không dirty), PUT thành công (s = đúng thân vừa gửi), 409 'self' (s = thân của op mới nhất, thẻ giữ thân 3 op gần nhất), sau khi gộp (B = H).
- `baseFor(cloudBase)` chỉ dùng B khi `u === cloudBase`; không có IDB thì B chỉ nằm trong bộ nhớ.
- Không có B (bản cũ, IDB lỗi, B lệch base): M = H + dòng/vị/đơn thuốc của máy này có id không có trong H; sửa/xóa của máy này không suy được thì bỏ, đếm và báo toast (đã tải file nháp). Không có nút đè.

## 2. Luật gộp (`mergeState(B, H, L, ask)`, hàm thuần)
Nguyên tắc: KHÔNG MẤT DỮ LIỆU.
- Theo id. Một bên đổi → lấy bên đổi; hai bên ra cùng giá trị → lấy; thêm mới không bao giờ đụng.
- Xóa ↔ sửa → giữ dòng đã sửa (đếm `kept`). Sửa ↔ sửa khác nhau → hỏi từng dòng (`confirm`: OK = Máy này, mặc định; Hủy = Máy khác). Tải file nháp `kho-truoc-gop-*.json` trước câu hỏi đầu tiên.
- Vị mới ở máy này trùng tên (nameKey) vị ở hub → nhập vào id hub (đổi productId trong dòng/đơn thuốc). Hai bên đổi tên trùng nhau → vị của máy này thêm " (2)".
- Vị bị xóa ở một bên mà dòng/đơn giữ lại còn dùng → giữ vị.
- Vị có ở cả hai bên: gộp riêng tên và giá nhập; tên chỉ hỏi khi cả hai cùng đổi.
- costPrice: chỉ một bên đổi → lấy bên đó; cả hai cùng đổi → giá của phiếu NHAP mới nhất trong M (luật lastImport); không có phiếu nhập → hỏi (không có B: lấy hub).
- Sổ đã chốt ở H: dòng trước mốc phải đúng như H (khác thì lấy bản H hoặc bỏ, đếm `closedDropped`). M.closed = H.closed.

## 3. Tồn
M.stock = H + L − B + Σ_t [e(M_t) − e(H_t) − e(L_t) + e(B_t)], e = +SL nhập / −SL bán theo productId; bên đã xóa vị có tồn 0 (chỉ xóa được vị khi tồn 0). Nhờ đó lệch(M) = lệch(H) + lệch(L) − lệch(B): B, H, L khớp nhập − bán thì M khớp; chỉnh tồn tay cũng cộng dồn. Ví dụ: B.A = 10; iPhone bán 2 (L.A = 8); Tauri nhập 5 (H.A = 15) ⇒ M.A = 13. Âm → 0, báo tên vị để đối soát. Không có B: tồn = H + Σ e(dòng chỉ có ở máy này và còn trong M).

## 4. Luồng `mergeConflict`
- Hộp sửa giao dịch đang mở (trước hoặc ngay sau khi tải H) → hoãn (giữ dữ liệu, hẹn thử lại). Tải H lỗi → giữ dữ liệu, hẹn thử lại.
- M qua `sanitize` (drops > 0 → không áp, giữ dữ liệu). db = M, cloudBase = H.updatedAt, B = H, dirty; đơn đang soạn (retailItems/remedyItems/nhapList) KHÔNG bị xóa; render lại tồn/gợi ý; toast tóm tắt.
- Gửi lại; 409 lại → gộp lại, tối đa 3 lần liên tiếp rồi báo + hẹn thử lại, không đè.
- X-Force chỉ còn ở Khôi phục từ file (đè có chủ đích, hub đã có bản truoc-ghi-de).

## 5. Bộ ca dùng chung
`tests/gop-ca.json`: các ca B/H/L → M (kết quả viết tay), `answer` = trả lời câu hỏi. Web chạy trong `tests/client.test.mjs`; app Mac chạy cùng file khi làm gộp đầy đủ (đợt sau).
