# Ngọ Môn WebGL và chữ hai dòng

## Checkpoint và khôi phục

Bản trước khi chỉnh hình học: [before-ngo-mon-20261129-225256.tar.gz](checkpoints/before-ngo-mon-20261129-225256.tar.gz). [Manifest](checkpoints/before-ngo-mon-20261129-225256.json) ghi hash các nguồn trước thay đổi. Không đưa `.env`, secret hoặc lịch sử Git vào archive.

Để chỉ hoàn tác phần scene/chữ của lần sửa này mà giữ cấu hình RSVP/nhạc hiện tại, chạy từ gốc project khi bạn quyết định khôi phục:

```sh
tar -xzf checkpoints/before-ngo-mon-20261129-225256.tar.gz index.html secret-pathways-assets/i18n.js
```

Không giải nén đè toàn bộ archive nếu sau checkpoint bạn đã chỉnh cấu hình khác. Bản cấu hình nhạc hiện tại được giữ nguyên trong lần sửa scene.

## Hình khối và vật liệu

Phần mới vẫn dựng bằng mesh Three.js trong [index.html](index.html):

- `buildShell`: nền đài chữ U, hai cánh tiến ra sân, ba lối chữ nhật xuyên hết chiều sâu khối đá; không dùng mặt phẳng đen để giả cửa. Bỏ cầu thang lớn phía trước vốn không hợp góc ngoài Ngọ Môn.
- `buildTemple`: hệ lầu trải ngang, hiên/cột son hai hàng, dầm và bracket, các mái giữa vàng và mái phụ xanh. Mái có vỏ dày, sống ngói hình học, fascia, bờ nóc và đường bờ chảy. Hình học gom theo vật liệu để giảm draw call.
- `texNgoStone` / `texNgoPaving`: canvas albedo, normal và roughness tạo lớp đá xây, khe ghép, dấu đục và sân lát có tương phản nhẹ; không tải texture bên ngoài.
- `buildHuePassage`: chuyển Phường Môn vào phía trong, sau đài, không còn cổng đồng đứng chắn tiền cảnh.
- Cỏ/cây trong scene được dời ra hai mép. Giữ các lớp chuyển động theo scroll và foreground các chương. Giảm lá, hạt, mưa và grain; giảm vignette, cân lại ánh sáng vàng đồng/đổ bóng xanh xám.
- Camera vẫn có sáu mốc và cùng đường nội suy theo scroll. Fit mobile lấy đủ bề rộng ở mở đầu, tiến gần để thấy chi tiết ở các chương sau. Giới hạn độ cao mắt nhìn để không lùi xuống dưới sân. Sky dome kín tránh thấy mép tấm trời khi camera đổi góc.

Đối chiếu hình khối với ảnh nghệ thuật được cung cấp và ảnh tư liệu tại [Thành ủy Huế — Kiến trúc đặc sắc Ngọ Môn](https://thanhuyhue.vn/tin-tuc-trong-tinh/van-hoa-du-lich/kien-truc-dac-sac-ngo-mon-truoc-kinh-thanh-hue.html), gồm ảnh nhìn từ góc tây nam và mô tả ba cửa giữa vuông–thẳng; [Sở Du lịch Huế — Ngọ Môn](https://huetourism.gov.vn/ngo-mon-bieu-tuong-vinh-hang-cua-co-do-hue/?pid=MjM3NTN8Y3NkbGRs0) xác nhận nền đài chữ U, lầu gỗ và hai sắc ngói. Đây là diễn giải mỹ thuật bằng mesh, không phải hồ sơ đo vẽ bảo tồn.

## Chữ

`buildWordmark` tách chuỗi theo newline và grapheme, đo advance và bounds thật có dấu. Mỗi dòng có font size, baseline và tâm riêng; nhóm chữ giữ scale đồng nhất ba trục. Với tiếng Việt, “Cố đô” cỡ 150 trong canvas và “Huế” cỡ 320. Từng glyph vẫn dùng gradient, reveal và chất liệu của bản trước.

`layoutWord` đặt khối chữ trong vùng nhìn xuống sân, tránh bị sàn che; nội suy fade theo cả tiến trình scroll và khoảng cách camera trước khi camera đi qua mặt chữ. `i18n.js` chỉ thay cách dựng HTML fallback, không thay giá trị dictionary. Fallback có cùng phân cấp dòng và đã kiểm tra khi không có WebGL.

## Đã kiểm tra

- Chromium desktop 1440×1000 và mobile touch 390×844, có bóng đổ 1024 ở preset mobile và 2048 ở desktop.
- Chữ đủ dấu, hai dòng căn giữa, bounds không tràn màn hình, font dòng trên nhỏ hơn dòng dưới.
- VI / EN / 中文 giữ đúng dictionary và fallback, giữ scroll và cùng scene instance khi đổi ngôn ngữ.
- Quay cuộn xuống hết sáu chương rồi cuộn ngược về đầu; kiểm tra camera không xuống dưới sân, không có lỗi console/WebGL, chữ trở lại đầy đủ.
- Đã xem ảnh tĩnh và các khung hình trong video để chỉnh tiếp: chữ từng bị sàn che, sân cũ giống bàn cờ và mép tấm trời khi camera mobile đổi góc đã được xử lý.
- `npm test`: 10 kiểm thử qua; `npm run build` qua. Không gửi đăng ký/email thật trong kiểm tra scene.
- Hash logo, mã RSVP và Apps Script không đổi; toàn bộ giá trị dictionary lời mời bằng ba ngôn ngữ không đổi. Không ghi đè cấu hình nhạc hiện có.

Ảnh, video và số đo kiểm tra ở [captures/ngo-mon/](captures/ngo-mon/). Các video MP4 là bản chuyển mã từ ghi hình trình duyệt thực tế.
