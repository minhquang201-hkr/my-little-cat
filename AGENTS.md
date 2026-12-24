# QUY TẮC BẮT BUỘC KHI SỬA GAME MY LITTLE CAT
1. **Giữ nguyên bố cục cũ**: TUYỆT ĐỐI KHÔNG tự ý sửa, xóa, sắp xếp lại hay ghi đè toàn bộ file `index.html` và `start.html`. Mọi tính năng mới (sự kiện, mini-game, hiệu ứng...) ưu tiên tách ra file `.js` / `.css` riêng và chỉ chèn đúng 1 dòng `<script>` / `<link>` vào `index.html`.
2. **Bảo vệ màn bắt đầu (`start.html`)**: Không xóa `start.html`, giữ nguyên cơ chế `sessionStorage.getItem('mlc_started')` điều hướng từ `index.html` về `start.html` khi mở lần đầu.
3. **Chống trắng canvas & đơ game**:
   - Không sửa `gameLoop()`, `loadGame()`, `render()`, `resizeCanvas()` hay logic 4 phòng cũ nếu không được yêu cầu rõ ràng.
   - Mọi lớp phủ hiệu ứng (tuyết rơi, cây thông, trang trí...) BẮT BUỘC phải có `pointer-events: none;`.
   - Mọi đoạn JS mới phải bọc trong `try { ... } catch (e) { console.error(e); }`.
4. **Kiểm tra trước khi kết thúc**: Sau khi sửa xong, phải kiểm tra không có lỗi `SyntaxError` (như thiếu/thừa dấu `{ }`, lệnh `break;` ngoài vòng lặp) rồi mới báo người dùng bấm `Ctrl + F5`.

