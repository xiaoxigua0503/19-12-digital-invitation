# Thiết lập RSVP, email xác nhận và nhạc nền

Mã nguồn đã sẵn sàng, nhưng chưa deploy công khai và chưa gửi email thật. Form mặc định báo **đăng ký chưa mở** (`rsvpEndpoint: ''`); nhạc để trống. Nội dung lời mời hiện tại được giữ trong dictionary VI / EN / 中文.

## Các nơi cần sửa

| Nội dung | Vị trí |
|---|---|
| Mã hoàn chỉnh để copy vào Apps Script | [apps-script/Code.gs](apps-script/Code.gs) |
| Sheet ID, thông tin sự kiện, chế độ email và secret | Apps Script → Project Settings → Script Properties |
| Đường dẫn API công khai và nguồn nhạc | [secret-pathways-assets/site-config.js](secret-pathways-assets/site-config.js) |
| Nhãn, validation, thông báo trong ba ngôn ngữ | Các key `rsvp.*`, `music.*` trong [secret-pathways-assets/i18n.js](secret-pathways-assets/i18n.js) |
| Proxy chạy local / Cloudflare Pages | [scripts/rsvp-proxy.mjs](scripts/rsvp-proxy.mjs), [functions/api/rsvp.js](functions/api/rsvp.js) |
| Hành vi / kiểu hiển thị form | [secret-pathways-assets/rsvp.js](secret-pathways-assets/rsvp.js), [secret-pathways-assets/rsvp.css](secret-pathways-assets/rsvp.css) |

Frontend chỉ chứa đường dẫn API công khai. Sheet ID, cấu hình email và secret không xuống trình duyệt. URL Web App công khai của Google đặt ở môi trường proxy. Đây là phương án dùng proxy được chuẩn bị cho project hiện tại để đọc được kết quả sau redirect của Google.

## 1. Tạo Sheet và Apps Script

1. Đăng nhập tài khoản sẽ sở hữu Sheet và gửi email. Tạo Google Sheet mới; giữ riêng tư. Có thể để script tự tạo tab `RSVP`.
2. Lấy ID nằm giữa `/d/` và `/edit` trong URL Sheet.
3. Chọn **Extensions → Apps Script**. Thay mã mẫu bằng toàn bộ [Code.gs](apps-script/Code.gs), lưu lại. Dùng V8 runtime (mặc định hiện nay).
4. Vào **Project Settings → Script Properties → Add script property**, thêm các giá trị sau. Viết thông tin sự kiện bằng tiếng Anh vì email luôn bằng tiếng Anh.

| Property | Giá trị |
|---|---|
| `SHEET_ID` | ID vừa lấy |
| `SHEET_NAME` | Tùy chọn, mặc định `RSVP` |
| `EVENT_NAME` | Tên sự kiện thực tế bằng tiếng Anh |
| `EVENT_DATETIME` | Ngày, giờ, múi giờ thực tế; ví dụ `15 December 2026, 5:00 PM (UTC+7)` — cần thay ví dụ này |
| `EVENT_VENUE` | Tên và địa chỉ địa điểm thực tế |
| `ORGANIZER_CONTACT` | Email / WeChat / số điện thoại liên hệ ban tổ chức |
| `MAIL_REPLY_TO` | Tùy chọn: email hợp lệ để khách trả lời |
| `RSVP_PROXY_SECRET` | Chuỗi ngẫu nhiên tối thiểu 32 ký tự, chỉ chia sẻ với proxy |
| `EMAIL_TEST_MODE` | Ban đầu đặt `true`. Chỉ giá trị `false` mới bật gửi MailApp thật |

Có thể tạo secret trên máy bằng `node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"`. Không đưa secret vào frontend hoặc commit lên Git.

5. Chọn hàm **setupRsvp** rồi bấm **Run**. Cấp quyền truy cập Sheet và gửi mail cho script của chính bạn. Hàm này kiểm tra cấu hình, tạo header và đọc hạn mức mail; **không gửi email**. Nếu dùng Workspace, chính sách quản trị có thể hạn chế Web App công khai hoặc quyền mail.
6. Tab sẽ có đúng các cột:

   `Timestamp, Full Name, WeChat ID, Phone, Email, Question, Language, Request ID, Email Status, Email Sent At`

Timestamp là ISO 8601 UTC. Dữ liệu khách được ghi bằng RichTextValue và định dạng văn bản, bao gồm chuỗi bắt đầu bằng `=`, `+`, `-`, `@`; không diễn giải thành công thức. Nếu header sẵn có không khớp, script dừng thay vì sửa dữ liệu cũ. Không đổi tên cột hoặc sắp xếp/chỉnh hàng thủ công khi đang nhận đăng ký.

Mỗi đăng ký mới được thêm ở hàng trống kế tiếp dưới script lock. Các trường đăng ký của hàng cũ không bị ghi đè. Chỉ hai cột trạng thái email được cập nhật theo quá trình gửi/gửi lại.

## 2. Bạn triển khai Google Web App khi sẵn sàng

1. Trong Apps Script: **Deploy → New deployment → Web app**.
2. **Execute as: Me** — tài khoản chủ Sheet. **Who has access: Anyone** để proxy gọi được mà không cần đăng nhập Google. Script còn kiểm tra shared secret cho mỗi lần gửi. Chế độ “Anyone with Google account” không phù hợp luồng server-to-server này.
3. Cấp quyền và copy URL công khai kết thúc bằng `/exec`. Không dùng URL `/dev` chỉ dành cho người có quyền chỉnh script.
4. Lần kiểm tra tích hợp đầu tiên: dùng Sheet thử riêng và `EMAIL_TEST_MODE=true`. Trạng thái lưu là `test`; trang thông báo chưa gửi email, và MailApp không được gọi để gửi mail.
5. Khi sửa mã script: **Deploy → Manage deployments → Edit → New version → Deploy**. Chỉ lưu mã trong editor chưa cập nhật bản Web App đã triển khai. Sửa Script Properties không cần tạo version mới.

Tham khảo chính thức: [Web Apps](https://developers.google.com/apps-script/guides/web), [Content Service và redirect](https://developers.google.com/apps-script/guides/content).

## 3. Kết nối proxy local

Server local đã có `/api/rsvp`. Tạo file riêng tư `.env` trong thư mục project:

```dotenv
APPS_SCRIPT_URL=https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec
RSVP_PROXY_SECRET=YOUR_SAME_RANDOM_SECRET
```

`.env` đã được Git ignore và server chặn truy cập từ trình duyệt. Dừng tiến trình đang chiếm 4186, rồi chạy:

```sh
node --env-file=.env scripts/dev-server.mjs
```

Trong [site-config.js](secret-pathways-assets/site-config.js), điền:

```js
rsvpEndpoint: '/api/rsvp',
```

Lưu file, live reload sẽ cập nhật trang. Proxy báo `not_open` nếu thiếu một trong hai biến môi trường. Để `rsvpEndpoint: ''` thì form đóng và không gửi request đăng ký.

`npm run dev` tự đọc `.env` tại gốc project, không phụ thuộc thư mục terminal. Các biến môi trường đã có sẵn vẫn được ưu tiên; `/__dev/status` báo chúng có khớp `.env` hay không, không trả giá trị secret. Dùng Node >=24.14. Server chủ động bật proxy cho `fetch` khi có HTTP_PROXY/HTTPS_PROXY (hoặc tên viết thường), tôn trọng NO_PROXY. Có thể đặt `NODE_USE_ENV_PROXY=0` để chẩn đoán đường trực tiếp. Không dán secret trực tiếp vào lệnh dễ bị lưu trong shell history hoặc chụp màn hình.

## 4. Phương án production đã chuẩn bị: Cloudflare Pages

Trang hiện tại là website tĩnh. GitHub Pages hoặc host chỉ phục vụ file tĩnh không chạy được proxy. Project đã có Pages Function để trang và API cùng origin; **chưa có thao tác deploy công khai**. Nếu chọn host khác, cần chạy cùng API này ở phía server và định tuyến cùng origin.

Khi bạn quyết định triển khai bằng Cloudflare Pages Git integration, dùng:

- Framework preset: none.
- Build command: `npm run build`.
- Output directory: `dist`.
- Project root: gốc repository này, để Cloudflare tìm thấy `functions/` và bundle phần import từ `scripts/`.
- Thêm biến môi trường `APPS_SCRIPT_URL` và encrypted secret `RSVP_PROXY_SECRET` cho production. Cấu hình preview riêng, trỏ tới script/Sheet **thử** có `EMAIL_TEST_MODE=true`.
- Frontend dùng `rsvpEndpoint: '/api/rsvp'`, không đặt URL Google vào đây.
- Dùng Pages hỗ trợ Functions; chỉ kéo thả thư mục file tĩnh lên dashboard sẽ không đủ cho API. Build chỉ xuất HTML và tài nguyên công khai, loại ZIP, tài liệu, mã Apps Script và file secret.

Có thể kiểm tra Pages trên máy, không deploy: sau khi có Wrangler CLI, tạo `.dev.vars` riêng tư với hai biến môi trường trên, chạy `npm run build`, rồi `npx wrangler pages dev dist --port 4187`. `.dev.vars` được Git ignore. Dù chạy local, nếu cấu hình Google thật thì request vẫn tới Google, vì vậy giữ script ở test mode.

Tham khảo: [Pages Functions API](https://developers.cloudflare.com/pages/tutorials/build-an-api-with-pages-functions/), [Pages configuration](https://developers.cloudflare.com/pages/functions/wrangler-configuration/).

### CORS và xác nhận lưu

Trình duyệt POST JSON cùng origin tới `/api/rsvp`. Proxy POST tới URL Google cố định, thêm secret, theo redirect ở phía server, kiểm tra phản hồi JSON và chỉ trả về trạng thái công khai. Luồng server-to-server không chịu CORS của trình duyệt. Request từ origin trình duyệt khác bị từ chối. Không có `mode: 'no-cors'`, JSONP hoặc báo thành công dựa trên opaque response.

Timeout có thể xảy ra sau khi Google đã lưu. Khi chưa đọc được xác nhận, UI giữ dữ liệu và báo chưa xác nhận lưu. Gửi lại thông tin không đổi sẽ dùng lại Request ID, kể cả sau khi đổi ngôn ngữ; backend trả lại kết quả cũ mà không thêm hàng/gửi mail lại. Chỉ phản hồi có `saved: true`, Request ID trùng và trạng thái hợp lệ mới tạo thông báo thành công. Sửa thông tin sẽ tạo ID mới; kiểm tra email chuẩn hóa vẫn chống thêm hàng trùng.

## 5. Email và gửi lại khi lỗi

- Lưu hàng mới và flush trước khi gửi. Email luôn bằng tiếng Anh; ngôn ngữ khách chọn được ghi riêng ở cột Language.
- Email có tên khách, thông tin sự kiện từ cấu hình và liên hệ ban tổ chức; HTML escape dữ liệu. Câu hỏi riêng của khách không nằm trong HTML hoặc plain-text email.
- Trạng thái: `pending` trước khi gửi, `sent` sau khi MailApp chấp nhận, `failed` khi MailApp lỗi, `test` khi tắt gửi thật. Chỉ `sent` mới có Email Sent At.
- Mail lỗi không làm mất đăng ký thành công. Retry cùng Request ID chỉ xác nhận hàng đã lưu. Email đã đăng ký với ID khác nhận thông báo trùng, không thêm hàng hoặc gửi mail lại.
- Ban tổ chức chạy thủ công **retryFailedEmails** trong editor để thử gửi lại tối đa 20 hàng `failed` mỗi lượt, dùng cùng script lock. Hàm bỏ qua `sent`, `test`, `pending`; chỉ cập nhật trạng thái email.
- Nếu tiến trình bị gián đoạn và còn `pending`, cần kiểm tra thực tế đã gửi chưa trước khi đổi trạng thái sang `failed` để thử lại. Gửi mail và ghi trạng thái là hai thao tác Google riêng, không có giao dịch nguyên tử bao trùm cả hai; không tự gửi lại trường hợp chưa rõ. `sent` không đồng nghĩa bảo đảm thư đã vào inbox.
- Đổi `EMAIL_TEST_MODE=false` không gửi lại hàng `test`. Nên chuyển sang Sheet production sạch. Chỉ đổi hàng test sang failed nếu bạn chủ động muốn gửi mail tới địa chỉ đó.

Tham khảo: [MailApp](https://developers.google.com/apps-script/reference/mail/mail-app), [LockService](https://developers.google.com/apps-script/reference/lock/lock-service), [RichTextValue](https://developers.google.com/apps-script/reference/spreadsheet/rich-text-value-builder). MailApp chịu hạn mức của tài khoản Google.

## 6. Tự thêm nhạc sau

Để `musicSrc: ''` trong [site-config.js](secret-pathways-assets/site-config.js) khi chưa có nhạc: ẩn nút, không tạo Audio và không request URL rỗng.

- File local: đặt file bạn chọn vào `assets/music/`, điền `musicSrc: 'assets/music/your-track.mp3'`.
- URL: dùng đường dẫn HTTPS trực tiếp tới file âm thanh mà khách truy cập được.
- Âm lượng mặc định `musicVolume: 0.18`, phạm vi 0–1.

`musicAutoplay: true` thử phát khi mở trang; nếu trình duyệt chặn âm thanh, tự thử lại sau lần chạm/bấm phím đầu tiên. Đặt `false` để chỉ phát bằng nút nhạc. Có nguồn mới hiện nút, phát lặp và pause không đưa thời gian về đầu. Đổi ngôn ngữ chỉ đổi nhãn; scroll không điều khiển nhạc. Lỗi phát/tải hiển thị thông báo đã dịch và không báo đang phát giả.

## 7. Kiểm chứng

`npm test`: giả lập Sheet, MailApp và LockService; kiểm tra thêm hàng, email trùng, retry, chuỗi giống công thức, escape HTML, loại câu hỏi khỏi email, lỗi mail/gửi lại và xác thực phản hồi proxy; kèm kiểm tra nguồn phục vụ/live reload.

Khi local server đang chạy, `node scripts/verify-rsvp-browser.mjs`: Chromium thật ở desktop 1440px và mobile 390px, ba ngôn ngữ, validation, giữ dữ liệu/vị trí cuộn, bấm gửi liên tiếp, báo email trùng, lưu thành công nhưng mail lỗi, retry cùng mã, cuộn xuống/lên và Audio giả lập. Ảnh và kết quả ở [captures/rsvp/](captures/rsvp/). Có thể đặt `PLAYWRIGHT_MODULE` trỏ đến Playwright nếu cài ở vị trí khác.

Các kiểm thử này không gọi Google và không gửi email. Đã kiểm tra bundle Pages Function bằng Wrangler trên máy; chưa kiểm tra runtime Cloudflare đã deploy. Quyền Google, redirect của Web App thực tế, thao tác Sheet thật, email đến hộp thư và giải mã file nhạc thật cần kiểm tra sau khi bạn cấu hình. Trước hết dùng Sheet riêng và `EMAIL_TEST_MODE=true`; chỉ bật gửi thật khi bạn chủ động muốn gửi mail.

## Chẩn đoán kết nối mà không tạo đăng ký

- Mở `http://localhost:4186/__dev/status`, xem `rsvpRuntime`: endpointConfigured, endpointValid, secretConfigured, endpointMatchesEnvFile, secretMatchesEnvFile và proxyMode. Đây là trạng thái tại lúc server khởi động, không chứa endpoint hoặc secret. Đổi `.env` cần khởi động lại server.
- Chạy `npm run diagnose:rsvp`. Script chỉ gửi Request ID/ngôn ngữ, thiếu cả tên và email, không gửi secret. Với mã Apps Script trong project, `doPost` trả `invalid_request` trước khi truy cập Sheet/MailApp. Nó kiểm tra DNS, từng redirect, mã HTTP và phản hồi JSON, không in URL đầy đủ, query hoặc body Google.
- Node `fetch` mặc định không dùng proxy chỉ vì môi trường có HTTPS_PROXY. Server local nay gọi `http.setGlobalProxyFromEnv()` một lần khi khởi động; không sửa TLS verification, cấu hình VPN hoặc dispatcher của Cloudflare.
- Log `[rsvp-proxy]` trên stderr chứa stage/reason, thời gian, HTTP status, tên host Google, loại nội dung và các mã lỗi mạng đã chọn lọc. Không ghi error.message/stack, request body, tên/email/câu hỏi, shared secret, URL deployment hoặc URL redirect có token. Browser vẫn nhận `unconfirmed` khi chưa xác nhận lưu, để retry cùng ID an toàn.

Lượt chẩn đoán trên máy ngày 29/11/2026: DNS Google hoạt động; TLS trực tiếp timeout, Node trực tiếp báo UND_ERR_CONNECT_TIMEOUT sau khoảng 10,6 giây. Node/curl qua proxy 127.0.0.1:7897 có lần đầu reset/timeout; thử từng chặng sau đó đều nhận 302 từ script.google.com tới script.googleusercontent.com, rồi 200 JSON invalid_request. Không có trang yêu cầu đăng nhập trong các lượt thành công. API local sau khi sửa trả 200 invalid_request trong khoảng 7,2 giây, xác nhận đã tới doPost mà không lưu đăng ký/gửi mail. Chưa thử đăng ký có tên/email hoặc gửi email thật.

Tài liệu Node: [proxy cho fetch](https://nodejs.org/learn/http/enterprise-network-configuration), [setGlobalProxyFromEnv](https://nodejs.org/download/release/v24.22.1/docs/api/http.html#httpsetglobalproxyfromenvproxyenv).

## Khi form báo `not_open`: xác định đúng tầng

Kết quả kiểm tra trực tiếp trên máy: frontend dùng `/api/rsvp`; server 4186 báo endpoint hợp lệ, endpoint/secret khớp `.env`, secret local đạt ít nhất 32 ký tự. Phép thử trực tiếp Google với dữ liệu giả hợp lệ nhưng **không có proxySecret** nhận HTTP 200 JSON `not_open`, đúng Request ID. Theo `doPost` hiện tại, request này chạy qua `config_()` rồi sẽ bị chặn bởi kiểm tra secret nếu cấu hình hợp lệ; nó không thể tới `sheet_()` hoặc MailApp. Kết quả xác định lỗi thuộc cấu hình Apps Script. Phép thử thiếu tên/email trước đó chỉ kiểm tra đường truyền và không xác nhận cấu hình.

### Kiểm tra bên Google mà không sửa dữ liệu

1. Mở **đúng project Apps Script có deployment `/exec` đang dùng**. Vào **Project Settings → Script Properties → Edit script properties**. Properties của project khác, User Properties hoặc Document Properties không được `config_()` đọc. Xem [tài liệu Properties Service](https://developers.google.com/apps-script/guides/properties).
2. Kiểm tra đúng tên, viết hoa và không để trống: `SHEET_ID`, `EVENT_NAME`, `EVENT_DATETIME`, `EVENT_VENUE`, `ORGANIZER_CONTACT`, `RSVP_PROXY_SECRET`. Tên property không có khoảng trắng thừa.
3. Thêm/kiểm tra `EMAIL_TEST_MODE`. Giá trị phải chính xác là `true` hoặc `false`, chữ thường, **không nhập dấu nháy**, không khoảng trắng trước/sau. `TRUE`, `'true'`, `"true"`, ` true ` hoặc bỏ trống đều sai. Khi chẩn đoán hãy giữ `true` để tắt gửi mail thật; không tự đổi sang `false` để chữa lỗi.
4. `RSVP_PROXY_SECRET` phải có ít nhất 32 ký tự và không chỉ chứa khoảng trắng. Sau khi đạt điều kiện này, giá trị phải khớp chính xác secret local. Không gửi, chụp màn hình hoặc log giá trị secret.
5. Có thể chỉ copy hàm **inspectRsvpConfig** từ [Code.gs](apps-script/Code.gs) vào editor, lưu, chọn hàm đó và bấm **Run**. Hàm chỉ đọc Script Properties, log `missingProperties`, `invalidProperties` và các boolean. Nó không ghi Properties, không mở/chỉnh Sheet, không gọi MailApp. Không cần deploy để chạy hàm thủ công này. Không dùng `setupRsvp` hoặc `retryFailedEmails` để thay cho phép kiểm tra chỉ đọc này.
6. Sửa các tên property được hàm báo và chọn **Save script properties**, rồi chạy lại `inspectRsvpConfig` cho tới `valid: true`. Thay đổi Script Properties có hiệu lực cho cùng project, không cần tạo version deployment mới. Nếu đổi mã xử lý Web App thì vẫn cần deploy version mới.

`SHEET_NAME` và `MAIL_REPLY_TO` là tùy chọn, thiếu chúng không gây `not_open`. `SHEET_ID` cần là ID thực giữa `/d/` và `/edit`, không phải cả URL; tuy nhiên một ID sai nhưng không rỗng có thể vượt qua `config_()` rồi lỗi truy cập Sheet sau đó (`server_error`). Secret đủ dài nhưng khác giữa local và Google dẫn tới `invalid_request`, không phải `not_open` do cấu hình. `valid: true` chỉ xác nhận các điều kiện của `config_()`, không xác nhận quyền Sheet hoặc khả năng gửi mail.

Không thể biết property cụ thể đang thiếu/sai chỉ từ phản hồi công khai `not_open`, vì `doPost` cố ý không trả chi tiết cấu hình ra frontend. Báo cáo chỉ đọc trong editor sẽ chỉ rõ tên cần sửa mà không tiết lộ giá trị.
