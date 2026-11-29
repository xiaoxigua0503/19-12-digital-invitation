# Phát triển trang Huế

## Chạy đúng nguồn hiện tại

```bash
npm run dev
```

Mở <http://localhost:4186/>. Không cần `npm install` hay build; dùng Node.js 20 trở lên.
Server [scripts/dev-server.mjs](scripts/dev-server.mjs) luôn lấy thư mục project
chứa chính script làm gốc, không lấy thư mục terminal làm gốc.

Có thể khởi chạy từ bất kỳ thư mục nào bằng:

```bash
node /home/xiaoxigua/kage/scripts/dev-server.mjs
```

Nguồn đang phục vụ trong workspace này:

- Thư mục: `/home/xiaoxigua/kage`
- HTML: [index.html](index.html)
- Nội dung ba ngôn ngữ: [secret-pathways-assets/i18n.js](secret-pathways-assets/i18n.js)
- Trạng thái tiến trình: <http://localhost:4186/__dev/status>

Endpoint trạng thái trả về PID, lệnh chạy, thư mục terminal, thư mục nguồn, đường
dẫn HTML và SHA-256 của HTML trên đĩa. Các response có header `X-Hue-Source-File`
để đối chiếu file, cùng `Cache-Control: no-store`. Nếu port đã bị chiếm, server
báo lỗi và dừng; không tự chuyển sang port khác.

Kiểm tra tiến trình trên Linux:

```bash
ss -ltnp 'sport = :4186'
curl http://localhost:4186/__dev/status
```

Khi chạy trong terminal, dùng Ctrl+C để dừng server. Nếu server đang chạy nền,
lấy PID từ endpoint trạng thái, kiểm tra đó là tiến trình của project này rồi
chạy `kill <PID>` trước khi khởi chạy lại.

## Sửa nội dung cho VI / EN / 中文

Sửa trực tiếp object `dictionary` trong
[secret-pathways-assets/i18n.js](secret-pathways-assets/i18n.js):

| Bản dịch | Vị trí cần sửa |
| --- | --- |
| Tiếng Việt | `dictionary.vi` |
| English | `dictionary.en` |
| 中文 | `dictionary.zh` |

Ví dụ, tìm key `"hero.line1"` trong đúng block ngôn ngữ:

```js
"vi": {
  "hero.line1": "Chạm vào Huế,"
},
"en": {
  "hero.line1": "A little closer"
},
"zh": {
  "hero.line1": "走近顺化，"
}
```

Đây là đoạn minh họa; giữ lại các key khác trong file thật. Không đổi tên key
khi chỉ sửa câu chữ, và giữ dấu phẩy/cú pháp JavaScript hợp lệ.

| Nội dung | Key |
| --- | --- |
| Tiêu đề tab, mô tả | `meta.title`, `meta.description` |
| Tên trên menu, dòng phụ, chữ lớn 3D | `brand.name`, `brand.tagline`, `brand.word` |
| Ba dòng tiêu đề đầu trang | `hero.line1`, `hero.line2`, `hero.line3` |
| Đoạn dẫn đầu trang | `hero.intro` |
| Menu, tên chương | `nav.*`, `gate.chapter`, `pathways.chapter`, `lessons.chapter`, `closing.chapter` |
| Nội dung chương đầu | `gate.*` |
| Tên và caption ba ảnh | `card.0.*` đến `card.2.*` |
| Năm điểm dừng | `note.0.*` đến `note.4.*` |
| Chương kết và nút dạo lại | `closing.*` |
| Footer | `footer.*` |
| Tooltip, nhãn thanh điều hướng chương | `rail.0` đến `rail.5`, `rail.label` |
| Nhãn mở/đóng menu | `menu.open`, `menu.close` |

Trong [index.html](index.html), thuộc tính `data-i18n="hero.line1"` nối phần tử
với key tương ứng. **Chữ nằm giữa các thẻ là bản dự phòng.** Hàm `paint()` trong
file i18n gán lại `textContent` từ dictionary ngay khi tải trang. Vì vậy chỉ sửa
chữ trong HTML rồi hard refresh vẫn thấy nội dung dictionary. Sửa HTML khi cần
đổi cấu trúc, CSS, hiệu ứng hoặc liên kết key; sửa dictionary khi cần đổi chữ.

Ngôn ngữ đã chọn được lưu ở `localStorage['hue.language']`. Nếu đang chọn EN,
việc sửa `dictionary.vi` không làm bản EN đổi theo; chọn VI để xem bản vừa sửa.
Đổi ngôn ngữ bằng các nút VI / EN / 中文 trên trang, không cần xóa bộ nhớ đệm.

## Live reload

Server theo dõi `index.html`, `secret-pathways-assets/` và `assets/`. Lưu HTML,
dictionary, JavaScript, CSS, font hoặc ảnh sẽ tự tải lại trình duyệt. File được
đọc trực tiếp từ đĩa ở mỗi request; không có thư mục build hay bản sao nguồn.
Vị trí cuộn được khôi phục sau màn hình tải; lựa chọn ngôn ngữ vẫn được giữ.

Client [scripts/live-reload.js](scripts/live-reload.js) chỉ được server phát triển
chèn vào response HTML. Nó không được thêm vào HTML nguồn và không chạy khi
triển khai trang tĩnh. Giao diện, cảnh WebGL và các hiệu ứng của trang không đổi.
Các thư mục ảnh chụp, ZIP và tài liệu không gây vòng lặp reload.

Kiểm tra server:

```bash
npm run test:dev
```
