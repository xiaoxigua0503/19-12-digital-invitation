/*
 * Chạm Việt — Lời mời văn hóa Việt Nam
 * Điền thông tin trong [ ... ] trước khi công bố.
 * RSVP và nhạc: rsvp.js; cấu hình công khai: site-config.js.
 */
(() => {
  'use strict';

  const dictionary = {
    vi: {
      "logo.alt": "Logo Hội Lưu học sinh Việt Nam tại Đại học Trùng Khánh",
      "rsvp.title": "Xác nhận tham dự",
      "rsvp.intro": "Để lại thông tin để ban tổ chức đón tiếp bạn chu đáo.",
      "rsvp.name": "Họ và tên",
      "rsvp.wechat": "ID WeChat",
      "rsvp.phone": "Số điện thoại",
      "rsvp.email": "Email",
      "rsvp.question": "Bạn có điều gì muốn hỏi ban tổ chức?",
      "rsvp.required": "Bắt buộc",
      "rsvp.optional": "Tùy chọn",
      "rsvp.phoneHint": "Có thể nhập mã quốc gia, ví dụ +84 912 345 678.",
      "rsvp.submit": "Gửi đăng ký",
      "rsvp.sending": "Đang gửi…",
      "rsvp.not_open": "Đăng ký chưa được mở. Vui lòng quay lại sau.",
      "rsvp.registered": "Đã ghi nhận đăng ký của bạn. Hẹn gặp bạn tại sự kiện!",
      "rsvp.mailDelayed": "Đăng ký đã được lưu. Email xác nhận đang chờ xử lý; bạn không cần đăng ký lại.",
      "rsvp.test": "Đã lưu đăng ký ở chế độ thử nghiệm. Chưa gửi email xác nhận.",
      "rsvp.already_registered": "Email này đã đăng ký. Bạn không cần gửi lại. Nếu cần hỗ trợ, vui lòng liên hệ ban tổ chức.",
      "rsvp.invalid_request": "Vui lòng kiểm tra thông tin đã nhập.",
      "rsvp.request_conflict": "Mã gửi này đã được dùng cho thông tin khác. Vui lòng tải lại trang trước khi gửi thông tin mới.",
      "rsvp.busy": "Hệ thống đang bận. Vui lòng thử lại; thông tin của bạn vẫn được giữ.",
      "rsvp.unconfirmed": "Chưa nhận được xác nhận lưu. Vui lòng thử gửi lại; hệ thống sẽ kiểm tra để tránh đăng ký trùng.",
      "rsvp.server_error": "Chưa thể xác nhận đăng ký. Vui lòng thử lại sau; thông tin của bạn vẫn được giữ.",
      "rsvp.nameError": "Vui lòng nhập họ và tên (tối đa 120 ký tự).",
      "rsvp.emailError": "Vui lòng nhập địa chỉ email hợp lệ.",
      "rsvp.phoneError": "Vui lòng kiểm tra số điện thoại; có thể dùng dấu + và mã quốc gia.",
      "rsvp.lengthError": "Thông tin vượt quá độ dài cho phép.",
      "rsvp.validation": "Vui lòng kiểm tra các trường được đánh dấu.",
      "music.play": "Bật nhạc nền",
      "music.pause": "Tắt nhạc nền",
      "music.loading": "Đang tải nhạc…",
      "music.error": "Chưa thể phát nhạc. Bạn có thể thử lại.",

      "meta.title": "Chạm Việt — Ngày lễ văn hóa Việt Nam",
      "meta.description": "Từ nét vàng son của Huế, mở một cuộc hẹn với văn hóa Việt Nam. Chạm Việt trân trọng mời bạn cùng gặp gỡ, khám phá và sẻ chia.",

      "brand.name": "CHẠM VIỆT",
      "brand.tagline": "NGÀY LỄ VĂN HÓA VIỆT NAM",
      "brand.word": "Cố đô\nHuế",

      "pre.title": "Một nét Việt, một lời mời",
      "pre.loading": "Khẽ mở một cuộc hẹn",

      "nav.label": "Khám phá lời mời",
      "menu.open": "Mở menu lời mời",
      "menu.close": "Đóng menu lời mời",

      "language.label": "Ngôn ngữ",
      "language.changed": "Đã chuyển sang tiếng Việt",

      "nav.gate": "Ngỏ lời",
      "nav.pathways": "Chạm Việt",
      "nav.lessons": "Cuộc hẹn",
      "nav.eternity": "Hẹn gặp",

      "hero.chapter": "Trân trọng kính mời — Lễ hội văn hóa Việt Nam",
      "hero.line1": "Một nét Việt.",
      "hero.line2": "Một lời mời.",
      "hero.line3": "Một cuộc gặp.",
      "hero.intro": "Mượn một chiều Huế để ngỏ lời. Mời bạn đến gần hơn với những thanh âm, hương vị và câu chuyện làm nên sắc màu Việt Nam.",
      "hero.scroll": "Cuộn để mở lời mời",
      "hero.side": "Hẹn giữa Chạm Việt",

      "chip.0.title": "Ngỏ lời",
      "chip.0.body": "Từ một nét vàng son, gửi bạn một lời chào.",

      "chip.1.title": "Chạm vào Chạm Việt",
      "chip.1.body": "Lắng một thanh âm, nhớ một hương vị, mở một câu chuyện.",

      "chip.2.title": "Dành nhau cuộc hẹn",
      "chip.2.body": "Một khoảng thời gian để gặp gỡ và gần nhau hơn.",

      "chip.3.title": "Hẹn gặp bạn",
      "chip.3.body": "Khép trang lời mời, mở đầu những điều đáng nhớ.",

      "preview.label": "Khám phá lời mời trong sắc chiều Cố đô Huế",
      "preview.title": "Nét Huế mở lời",
      "preview.caption": "Một chiều vàng son, một cuộc hẹn mới",

      "gate.chapter": "01 — Gửi bạn một lời mời",
      "gate.note": "Ngỏ lời",
      "gate.heading": "Mượn nét Huế. Gửi lời thương mến.",
      "gate.lead": "Có những lời chào bắt đầu bằng một cảnh sắc. Một mái ngói giữ nắng, một hàng cột son, một bóng nước ôm màu trời cũ. Từ nét đẹp ấy của Huế, chúng tôi gửi đến bạn lời mời gặp gỡ cùng văn hóa Việt Nam.",
      "gate.body": "[TÊN BAN TỔ CHỨC] trân trọng mời bạn đến với Chạm Việt tại [ĐỊA ĐIỂM TỔ CHỨC]. Dù Việt Nam là quê hương thân thuộc hay một miền văn hóa bạn đang muốn tìm hiểu, mong cuộc hẹn này sẽ mang chúng ta đến gần nhau hơn.",
      "gate.cta": "Mở tiếp lời mời",

      "stat.0": "Chặng mở lời",
      "stat.1": "Sắc màu khám phá",
      "stat.2": "Cuộc hẹn cùng nhau",
      "stat.3": "Điều để nhớ",

      "pathways.chapter": "02 — Những sắc màu muốn sẻ chia",
      "pathways.note": "Cùng khám phá",

      "card.0.title": "Thanh âm Việt",
      "card.0.note": "Lắng nghe",
      "card.0.caption": "Một giai điệu ngân lên, một miền văn hóa mở ra",

      "card.1.title": "Hương vị quê nhà",
      "card.1.note": "Cảm nhận",
      "card.1.caption": "Trong một hương vị, có những câu chuyện để sẻ chia",

      "card.2.title": "Những cuộc gặp",
      "card.2.note": "Kết nối",
      "card.2.caption": "Từ một lời chào, thành một điều đáng nhớ",

      "lessons.chapter": "03 — Dành nhau một cuộc hẹn",
      "lessons.note": "Thông tin tham dự",
      "lessons.heading": "Một ngày gặp gỡ. Nhiều điều ở lại.",
      "lessons.intro": "Cảnh sắc mở đầu lời mời; sự hiện diện của bạn làm nên cuộc hẹn. Xin lưu lại những thông tin dưới đây để chúng ta gặp nhau đúng lúc, đúng nơi.",

      "note.0.title": "Người gửi lời mời",
      "note.0.note": "Ban tổ chức",
      "note.0.body": "[TÊN BAN TỔ CHỨC]. Chúng tôi cùng chuẩn bị một không gian để văn hóa Việt Nam được kể, được cảm nhận và được sẻ chia.",
      "note.0.pause": "Trân trọng đón bạn",

      "note.1.title": "Hẹn vào ngày ấy",
      "note.1.note": "Thời gian",
      "note.1.body": "[NGÀY THÁNG NĂM] · [GIỜ BẮT ĐẦU–KẾT THÚC] · [MÚI GIỜ]. Đón khách từ [GIỜ CHECK-IN].",
      "note.1.pause": "Dành một khoảng thời gian cho nhau",

      "note.2.title": "Nơi mình gặp nhau",
      "note.2.note": "Địa điểm",
      "note.2.body": "[TÊN ĐỊA ĐIỂM] · [ĐỊA CHỈ ĐẦY ĐỦ]. Mong từ nhiều lối đến, chúng ta sẽ gặp nhau ở cùng một cuộc hẹn.",
      "note.2.pause": "Hẹn bạn tại đây",

      "note.3.title": "Những điều đang chờ",
      "note.3.note": "Chương trình",
      "note.3.body": "[ĐIỀN CÁC HOẠT ĐỘNG VÀ KHUNG GIỜ ĐÃ XÁC NHẬN]. Mỗi phần của ngày hội là một lời mời cùng khám phá và cùng tham gia.",
      "note.3.pause": "Cùng tạo nên ngày hội",

      "note.4.title": "Gửi một lời hồi đáp",
      "note.4.note": "Đăng ký tham dự",
      "note.4.body": "Xác nhận tại [LINK RSVP / CÁCH ĐĂNG KÝ] trước [HẠN ĐĂNG KÝ]. [THÔNG TIN VÉ]. Liên hệ hỗ trợ: [EMAIL / WECHAT].",
      "note.4.pause": "Để chúng tôi chuẩn bị đón bạn",

      "closing.chapter": "04 — Lời mời còn mở",
      "closing.heading": "Bạn đến chứ?",
      "closing.body": "Chiều Huế có thể khép lại trên màn hình, nhưng cuộc hẹn của chúng ta chỉ vừa mở ra. Mong được gặp bạn giữa những câu chuyện Việt, để khi ra về, mỗi người mang theo một kỷ niệm của riêng mình.",
      "closing.cta": "Đọc lại lời mời",

      "footer.intro": "Mượn nét vàng son của Huế để ngỏ lời; mượn văn hóa Việt để nối những cuộc gặp. Chạm Việt trân trọng chờ đón bạn.",

      "footer.chapters": "Lời mời",
      "footer.details": "Sắc màu sẻ chia",
      "footer.return": "Hẹn gặp bạn",

      "footer.chapter.0": "Gửi bạn một lời mời",
      "footer.chapter.1": "Những sắc màu Việt",
      "footer.chapter.2": "Thông tin cuộc hẹn",
      "footer.chapter.3": "Lời mời còn mở",

      "footer.detail.0": "Nét Huế mở lời",
      "footer.detail.1": "Thanh âm Việt",
      "footer.detail.2": "Hương vị quê nhà",
      "footer.detail.3": "Những cuộc gặp",

      "footer.return.0": "Lời mở đầu",
      "footer.return.1": "Thời gian và địa điểm",
      "footer.return.2": "Lời hẹn cuối trang",

      "footer.copyright": "© [NĂM] Chạm Việt · [BAN TỔ CHỨC]",
      "footer.motto": "Một nét Việt. Một cuộc gặp.",
      "footer.location": "[ĐỊA ĐIỂM TỔ CHỨC THỰC TẾ]",

      "rail.label": "Điều hướng lời mời",
      "rail.0": "Mở lời mời",
      "rail.1": "01 — Ngỏ lời",
      "rail.2": "02 — Sắc màu Việt",
      "rail.3": "03 — Cuộc hẹn",
      "rail.4": "04 — Hẹn gặp bạn",
      "rail.5": "Kết lời",

      "language.native.vi": "Tiếng Việt",
      "language.native.en": "English",
      "language.native.zh": "中文"
    },

    en: {
      "logo.alt": "Logo of the Vietnamese Students Association at Chongqing University",
      "rsvp.title": "Join us",
      "rsvp.intro": "Share your details so our team can prepare a warm welcome.",
      "rsvp.name": "Full name",
      "rsvp.wechat": "WeChat ID",
      "rsvp.phone": "Phone number",
      "rsvp.email": "Email",
      "rsvp.question": "Is there anything you would like to ask the organizers?",
      "rsvp.required": "Required",
      "rsvp.optional": "Optional",
      "rsvp.phoneHint": "Country codes are welcome, e.g. +84 912 345 678.",
      "rsvp.submit": "Confirm attendance",
      "rsvp.sending": "Sending…",
      "rsvp.not_open": "Registration is not open yet. Please check back later.",
      "rsvp.registered": "Your registration is confirmed. We look forward to seeing you!",
      "rsvp.mailDelayed": "Your registration has been saved. Your confirmation email is pending; you do not need to register again.",
      "rsvp.test": "Registration saved in test mode. No confirmation email was sent.",
      "rsvp.already_registered": "This email is already registered. There is no need to submit again. Please contact the organizers if you need help.",
      "rsvp.invalid_request": "Please check the details you entered.",
      "rsvp.request_conflict": "This request ID was used for different details. Please reload before submitting new details.",
      "rsvp.busy": "The service is busy. Please try again; your details have been kept.",
      "rsvp.unconfirmed": "We have not received confirmation that your registration was saved. Please retry; duplicate registrations will be checked.",
      "rsvp.server_error": "We could not confirm your registration. Please try again later; your details have been kept.",
      "rsvp.nameError": "Please enter your full name (up to 120 characters).",
      "rsvp.emailError": "Please enter a valid email address.",
      "rsvp.phoneError": "Please check your phone number; a + and country code are supported.",
      "rsvp.lengthError": "This entry exceeds the allowed length.",
      "rsvp.validation": "Please check the highlighted fields.",
      "music.play": "Play background music",
      "music.pause": "Pause background music",
      "music.loading": "Loading music…",
      "music.error": "Music could not be played. You can try again.",

      "meta.title": "Chạm Việt — Vietnamese Cultural Festival",
      "meta.description": "Inspired by the beauty of Huế, Chạm Việt invites you to discover Vietnamese culture through shared stories, encounters and moments.",

      "brand.name": "CHẠM VIỆT",
      "brand.tagline": "A VIETNAMESE CULTURAL INVITATION",
      "brand.word": "VIỆT",

      "pre.title": "A glimpse of Vietnam, an invitation",
      "pre.loading": "Opening a shared moment",

      "nav.label": "Explore the invitation",
      "menu.open": "Open invitation menu",
      "menu.close": "Close invitation menu",

      "language.label": "Language",
      "language.changed": "Switched to English",

      "nav.gate": "Welcome",
      "nav.pathways": "Discover",
      "nav.lessons": "Our gathering",
      "nav.eternity": "See you there",

      "hero.chapter": "You are warmly invited — Vietnamese Cultural Festival",
      "hero.line1": "A glimpse of Vietnam.",
      "hero.line2": "An invitation.",
      "hero.line3": "A moment together.",
      "hero.intro": "Let an evening in Huế open our invitation. Come closer to the sounds, flavours and stories that give Vietnamese culture its many colours.",
      "hero.scroll": "Scroll to open the invitation",
      "hero.side": "Meet at Chạm Việt",

      "chip.0.title": "A warm welcome",
      "chip.0.body": "From the glow of old rooftops, a greeting reaches you.",

      "chip.1.title": "Discover Vietnam",
      "chip.1.body": "Hear a melody, savour a flavour, discover a story.",

      "chip.2.title": "Make time to meet",
      "chip.2.body": "A moment for new encounters and closer connections.",

      "chip.3.title": "See you there",
      "chip.3.body": "Where this invitation ends, new memories can begin.",

      "preview.label": "Explore the invitation through imagery inspired by Huế",
      "preview.title": "An opening from Huế",
      "preview.caption": "An ancient glow, a new encounter",

      "gate.chapter": "01 — An invitation for you",
      "gate.note": "Welcome",
      "gate.heading": "Inspired by Huế. Offered with warmth.",
      "gate.lead": "Some greetings begin with a place: a tiled roof holding the last light, vermilion columns, water reflecting an evening sky. From the beauty of Huế, we offer you an invitation to encounter Vietnamese culture.",
      "gate.body": "[ORGANISER] warmly invites you to Chạm Việt at [EVENT VENUE]. Whether Vietnam feels like home or is a culture you are just beginning to discover, we hope this gathering will bring us a little closer.",
      "gate.cta": "Discover the invitation",

      "stat.0": "Invitation chapters",
      "stat.1": "Colours to discover",
      "stat.2": "Shared gathering",
      "stat.3": "Memories to make",

      "pathways.chapter": "02 — Colours we wish to share",
      "pathways.note": "Discover together",

      "card.0.title": "Sounds of Vietnam",
      "card.0.note": "Listen",
      "card.0.caption": "A melody begins; a culture opens its doors",

      "card.1.title": "A taste of home",
      "card.1.note": "Savour",
      "card.1.caption": "Within every flavour, a story waiting to be shared",

      "card.2.title": "New encounters",
      "card.2.note": "Connect",
      "card.2.caption": "A simple hello can become a lasting memory",

      "lessons.chapter": "03 — Make time to come together",
      "lessons.note": "Attendance details",
      "lessons.heading": "One gathering. Much to take with you.",
      "lessons.intro": "The scenery opens our invitation; your presence brings it to life. Keep the details below so we can meet at the right time and place.",

      "note.0.title": "From your hosts",
      "note.0.note": "The organiser",
      "note.0.body": "[ORGANISER]. Together, we are preparing a space where Vietnamese culture can be shared through stories and experience.",
      "note.0.pause": "We look forward to welcoming you",

      "note.1.title": "Save this moment",
      "note.1.note": "Date and time",
      "note.1.body": "[DATE] · [START–END TIME] · [TIME ZONE]. Check-in opens at [CHECK-IN TIME].",
      "note.1.pause": "Make a little time for one another",

      "note.2.title": "Where we will meet",
      "note.2.note": "The venue",
      "note.2.body": "[VENUE] · [FULL ADDRESS]. From different starting points, we hope to find ourselves at the same gathering.",
      "note.2.pause": "We will meet you here",

      "note.3.title": "What awaits",
      "note.3.note": "The programme",
      "note.3.body": "[ADD CONFIRMED ACTIVITIES AND TIMES]. Each part of the day is an invitation to discover and take part together.",
      "note.3.pause": "Help bring the gathering to life",

      "note.4.title": "Send us your reply",
      "note.4.note": "Registration",
      "note.4.body": "Please confirm at [RSVP LINK / REGISTRATION METHOD] by [DEADLINE]. [ADMISSION DETAILS]. For assistance: [EMAIL / WECHAT].",
      "note.4.pause": "So we can prepare to welcome you",

      "closing.chapter": "04 — The invitation remains open",
      "closing.heading": "Will you join us?",
      "closing.body": "The evening in Huế may fade from your screen, but our gathering is only beginning. We hope to meet you among the stories of Vietnam, and that each of us will leave with a memory of our own.",
      "closing.cta": "Revisit the invitation",

      "footer.intro": "The beauty of Huế opens our invitation; Vietnamese culture brings us together. Chạm Việt looks forward to welcoming you.",

      "footer.chapters": "The invitation",
      "footer.details": "Colours to share",
      "footer.return": "See you there",

      "footer.chapter.0": "An invitation for you",
      "footer.chapter.1": "Colours of Vietnam",
      "footer.chapter.2": "Gathering details",
      "footer.chapter.3": "An open invitation",

      "footer.detail.0": "An opening from Huế",
      "footer.detail.1": "Sounds of Vietnam",
      "footer.detail.2": "A taste of home",
      "footer.detail.3": "New encounters",

      "footer.return.0": "The beginning",
      "footer.return.1": "Time and venue",
      "footer.return.2": "Our closing invitation",

      "footer.copyright": "© [YEAR] Chạm Việt · [ORGANISER]",
      "footer.motto": "A glimpse of Vietnam. A moment together.",
      "footer.location": "[ACTUAL EVENT VENUE]",

      "rail.label": "Invitation navigation",
      "rail.0": "Open the invitation",
      "rail.1": "01 — Welcome",
      "rail.2": "02 — Discover Vietnam",
      "rail.3": "03 — Our gathering",
      "rail.4": "04 — See you there",
      "rail.5": "Closing words",

      "language.native.vi": "Tiếng Việt",
      "language.native.en": "English",
      "language.native.zh": "中文"
    },

    zh: {
      "logo.alt": "重庆大学越南留学生会会徽",
      "rsvp.title": "确认出席",
      "rsvp.intro": "请留下您的信息，方便主办团队为您的到来做好准备。",
      "rsvp.name": "姓名",
      "rsvp.wechat": "微信号",
      "rsvp.phone": "电话号码",
      "rsvp.email": "电子邮箱",
      "rsvp.question": "您有什么问题想咨询主办方？",
      "rsvp.required": "必填",
      "rsvp.optional": "选填",
      "rsvp.phoneHint": "支持国际区号，例如 +84 912 345 678。",
      "rsvp.submit": "提交报名",
      "rsvp.sending": "正在提交…",
      "rsvp.not_open": "报名尚未开放，请稍后再来。",
      "rsvp.registered": "您的报名已确认。期待与您相见！",
      "rsvp.mailDelayed": "您的报名已保存。确认邮件正在处理中，无需再次报名。",
      "rsvp.test": "报名已在测试模式下保存，未发送确认邮件。",
      "rsvp.already_registered": "此邮箱已经报名，无需再次提交。如需帮助，请联系主办方。",
      "rsvp.invalid_request": "请检查您填写的信息。",
      "rsvp.request_conflict": "此请求编号已用于其他信息。提交新信息前，请先刷新页面。",
      "rsvp.busy": "系统繁忙，请重试。您填写的信息已保留。",
      "rsvp.unconfirmed": "尚未收到报名已保存的确认，请重试。系统会检查并避免重复报名。",
      "rsvp.server_error": "暂时无法确认报名，请稍后重试。您填写的信息已保留。",
      "rsvp.nameError": "请填写姓名（最多120个字符）。",
      "rsvp.emailError": "请填写有效的电子邮箱地址。",
      "rsvp.phoneError": "请检查电话号码，支持加号和国际区号。",
      "rsvp.lengthError": "填写的内容超出允许长度。",
      "rsvp.validation": "请检查标出的项目。",
      "music.play": "播放背景音乐",
      "music.pause": "暂停背景音乐",
      "music.loading": "音乐加载中…",
      "music.error": "暂时无法播放音乐，您可以重试。",

      "meta.title": "Chạm Việt — 一封邀请，一场相聚",
      "meta.description": "借顺化古都之美开启邀请，Chạm Việt 邀您走近越南文化，在故事与相遇中分享美好时光。",

      "brand.name": "Chạm Việt",
      "brand.tagline": "一场越南文化之约",
      "brand.word": "越南",

      "pre.title": "一抹越南风情，一封诚挚邀请",
      "pre.loading": "轻启一场相约",

      "nav.label": "探索邀请函",
      "menu.open": "打开邀请函菜单",
      "menu.close": "关闭邀请函菜单",

      "language.label": "语言",
      "language.changed": "已切换为中文",

      "nav.gate": "诚邀",
      "nav.pathways": "越南风情",
      "nav.lessons": "相约",
      "nav.eternity": "期待见面",

      "hero.chapter": "诚挚邀请 — 越南文化节",
      "hero.line1": "一抹越南风情，",
      "hero.line2": "一封诚挚邀请，",
      "hero.line3": "一场温暖相聚。",
      "hero.intro": "借顺化的一城暮色，向您轻轻问候。邀您走近越南的声韵、风味与故事，共赏文化的多彩面貌。",
      "hero.scroll": "向下滚动，开启邀请",
      "hero.side": "相约 Chạm Việt",

      "chip.0.title": "诚挚问候",
      "chip.0.body": "从古都檐角的一缕金光，送出一声问候。",

      "chip.1.title": "走近越南",
      "chip.1.body": "听一段旋律，品一缕滋味，遇见一个故事。",

      "chip.2.title": "为相聚留步",
      "chip.2.body": "留一点时间，认识新朋友，让彼此更亲近。",

      "chip.3.title": "期待见面",
      "chip.3.body": "邀请函的末尾，是新回忆的开篇。",

      "preview.label": "在顺化暮色的视觉意象中探索邀请",
      "preview.title": "借古都之美开篇",
      "preview.caption": "一城旧日光华，一场新的相遇",

      "gate.chapter": "01 — 给您的一封邀请",
      "gate.note": "诚邀",
      "gate.heading": "借顺化之美，寄一份诚意。",
      "gate.lead": "有些问候，从一处风景开始：屋檐留住夕阳，朱柱映着暮色，水面收起旧城的天光。借顺化的这份美，我们向您发出一场越南文化之约。",
      "gate.body": "[主办方名称]诚邀您于[活动地点]参加 Chạm Việt。无论越南是您熟悉的故乡，还是正想了解的一方文化，愿这次相聚，让我们离彼此更近一些。",
      "gate.cta": "继续开启邀请",

      "stat.0": "邀请篇章",
      "stat.1": "文化主题",
      "stat.2": "共同的相约",
      "stat.3": "值得珍藏的回忆",

      "pathways.chapter": "02 — 想与您分享的越南风情",
      "pathways.note": "一起探索",

      "card.0.title": "越南之声",
      "card.0.note": "聆听",
      "card.0.caption": "一段旋律响起，一方文化徐徐展开",

      "card.1.title": "家乡风味",
      "card.1.note": "品味",
      "card.1.caption": "一缕滋味里，藏着值得分享的故事",

      "card.2.title": "相遇与交流",
      "card.2.note": "连接",
      "card.2.caption": "从一声问候，走向一段难忘的回忆",

      "lessons.chapter": "03 — 为彼此留一场相聚",
      "lessons.note": "参与信息",
      "lessons.heading": "一日相聚，回忆悠长。",
      "lessons.intro": "风景为邀请开篇，您的到来让相约成真。请记下以下信息，让我们在约定的时间与地点相见。",

      "note.0.title": "谁在寄出邀请",
      "note.0.note": "主办方",
      "note.0.body": "[主办方名称]。我们共同准备一个空间，让越南文化在讲述、感受与分享中与您相遇。",
      "note.0.pause": "诚挚欢迎您的到来",

      "note.1.title": "把这一天留给相聚",
      "note.1.note": "活动时间",
      "note.1.body": "[活动日期] · [开始–结束时间] · [时区]。签到时间：[签到时间]。",
      "note.1.pause": "为彼此留一点时间",

      "note.2.title": "我们在哪里见面",
      "note.2.note": "活动地点",
      "note.2.body": "[场地名称] · [详细地址]。愿我们从不同的来处，走向同一场温暖的相聚。",
      "note.2.pause": "在这里等您",

      "note.3.title": "有哪些安排在等您",
      "note.3.note": "活动安排",
      "note.3.body": "[填写已确认的活动与时间]。愿每一段安排，都成为一起探索、一起参与的契机。",
      "note.3.pause": "一起让相聚更加精彩",

      "note.4.title": "寄回您的回应",
      "note.4.note": "报名参与",
      "note.4.body": "请于[报名截止日期]前通过[RSVP链接 / 报名方式]确认参加。[票务说明]。如需帮助，请联系[邮箱 / 微信]。",
      "note.4.pause": "让我们为迎接您做好准备",

      "closing.chapter": "04 — 邀请仍为您敞开",
      "closing.heading": "一起赴约？",
      "closing.body": "屏幕上的顺化暮色或许渐渐收起，我们的相聚却刚刚开始。期待在越南的故事里与您相见，让每个人离开时，都带走一段属于自己的回忆。",
      "closing.cta": "重温这份邀请",

      "footer.intro": "借顺化的朱红与金色寄出邀请，以越南文化连接彼此。Chạm Việt，诚挚期待您的到来。",

      "footer.chapters": "这份邀请",
      "footer.details": "分享越南风情",
      "footer.return": "期待见面",

      "footer.chapter.0": "给您的一封邀请",
      "footer.chapter.1": "越南文化之美",
      "footer.chapter.2": "相约信息",
      "footer.chapter.3": "邀请仍为您敞开",

      "footer.detail.0": "借古都之美开篇",
      "footer.detail.1": "越南之声",
      "footer.detail.2": "家乡风味",
      "footer.detail.3": "相遇与交流",

      "footer.return.0": "开篇问候",
      "footer.return.1": "时间与地点",
      "footer.return.2": "篇末之约",

      "footer.copyright": "© [年份] Chạm Việt · [主办方]",
      "footer.motto": "一抹越南风情，一场温暖相聚。",
      "footer.location": "[实际活动地点]",

      "rail.label": "邀请函导航",
      "rail.0": "开启邀请",
      "rail.1": "01 — 诚挚邀请",
      "rail.2": "02 — 越南风情",
      "rail.3": "03 — 相约信息",
      "rail.4": "04 — 期待见面",
      "rail.5": "篇末寄语",

      "language.native.vi": "Tiếng Việt",
      "language.native.en": "English",
      "language.native.zh": "中文"
    }
  };

  const storageKey = 'hue.language';
  let language = 'vi';

  try {
    const saved = localStorage.getItem(storageKey);
    if (Object.hasOwn(dictionary, saved)) {
      language = saved;
    }
  } catch (_) {}

  const attrs = ['aria-label', 'title', 'content', 'placeholder', 'alt'];
  let revision = 0;

  function t(key) {
    const value = dictionary[language][key];

    if (typeof value !== 'string') {
      throw new Error('Missing translation: ' + language + ':' + key);
    }

    return value;
  }

  function paint() {
    document.documentElement.lang =
      language === 'zh' ? 'zh-CN' : language;

    document.querySelectorAll('[data-i18n]').forEach(el => {
      if (el.classList.contains('word-fb')) {
        el.replaceChildren();
        const lines = t(el.dataset.i18n).split(/\r?\n/).filter(line => line.trim());
        lines.forEach((line, index) => {
          const span = document.createElement('span');
          span.textContent = line;
          span.className = lines.length > 1 && index === 0 ? 'word-fb-kicker' : 'word-fb-main';
          el.appendChild(span);
        });
      } else {
        el.textContent = t(el.dataset.i18n);
      }

      if (el.dataset.wordReady) {
        delete el.dataset.wordReady;
      }
    });

    attrs.forEach(attr => {
      document.querySelectorAll('[data-i18n-' + attr + ']').forEach(el => {
        el.setAttribute(
          attr,
          t(el.getAttribute('data-i18n-' + attr))
        );
      });
    });

    document.querySelectorAll('[data-language]').forEach(button => {
      button.setAttribute(
        'aria-pressed',
        String(button.dataset.language === language)
      );
    });
  }

  const fontsReady = Promise.all([
    document.fonts.load(
      '400 16px HueSans',
      Object.values(dictionary.vi).join(' ')
    ),
    document.fonts.load(
      '600 320px HueSans',
      dictionary.vi['brand.word']
    ),
    document.fonts.load(
      '400 16px HueChinese',
      Object.values(dictionary.zh).join(' ')
    ),
    document.fonts.load(
      '700 320px HueChinese',
      dictionary.zh['brand.word']
    )
  ]);

  function setLanguage(next) {
    if (!Object.hasOwn(dictionary, next) || next === language) {
      return;
    }

    const state = window.HueExperience?.capture();
    const currentRevision = ++revision;
    const minimumHeight = scrollY + innerHeight;

    language = next;
    paint();

    if (document.documentElement.scrollHeight < minimumHeight) {
      const footer = document.querySelector('.foot');

      if (footer) {
        footer.style.minHeight = (
          footer.offsetHeight
          + minimumHeight
          - document.documentElement.scrollHeight
        ) + 'px';
      }
    }

    try {
      localStorage.setItem(storageKey, language);
    } catch (_) {}

    if (state && window.HueExperience) {
      window.HueExperience.translate(state);
    }

    document.dispatchEvent(new CustomEvent('hue:languagechange'));

    const status = document.getElementById('language-status');

    if (status) {
      status.textContent = t('language.changed');
    }

    fontsReady.then(() => {
      if (
        currentRevision === revision
        && window.HueExperience
        && !state
      ) {
        window.HueExperience.translate(null);
      }
    });
  }

  window.HueI18n = {
    t,
    setLanguage,
    fontsReady,
    dictionary,
    get language() {
      return language;
    }
  };

  paint();

  document.querySelectorAll('[data-language]').forEach(button => {
    button.addEventListener('click', () => {
      setLanguage(button.dataset.language);
    });
  });
})();