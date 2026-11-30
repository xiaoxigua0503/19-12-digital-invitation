/*
 * Chạm Việt — Lời mời văn hóa Việt Nam
 * Ngôn ngữ: Tiếng Việt / English / 中文.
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
      "rsvp.optional": "",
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

      "hero.chapter": "Hội lưu học sinh Việt Nam — Trân trọng kính mời",
      "hero.line1": "Một nét Việt.",
      "hero.line2": "Một lời mời.",
      "hero.line3": "Một cuộc gặp.",
      "hero.intro": "Mượn một chiều Huế để ngỏ lời. Mời bạn đến gần hơn với những thanh âm, hương vị và câu chuyện làm nên sắc màu Việt Nam.",
      "hero.scroll": "Cuộn để mở lời mời",
      "hero.side": "Chiều cố đô Hẹn vàng son",

      "chip.0.title": "Ngỏ lời",
      "chip.0.body": "Từ một nét vàng son, gửi bạn một lời chào.",

      "chip.1.title": "Chạm vào Chạm Việt",
      "chip.1.body": "Lắng một thanh âm, nhớ một hương vị, mở một câu chuyện.",

      "chip.2.title": "Dành nhau cuộc hẹn",
      "chip.2.body": "Một khoảng thời gian để gặp gỡ và gần nhau hơn.",

      "chip.3.title": "Hẹn gặp bạn",
      "chip.3.body": "Khép trang lời mời, mở đầu những điều đáng nhớ.",

      "preview.label": "Khám phá lời mời trong sắc chiều Cố đô Huế",
      "preview.title": "Huế mộng mơ",
      "preview.caption": "Một chiều vàng son, một cuộc hẹn mới",

      "gate.chapter": "01 — Gửi bạn một lời mời",
      "gate.note": "Ngỏ lời",
      "gate.heading": "Mượn nét Huế. Gửi lời thương mến.",
      "gate.lead": "Có lời chào bắt đầu từ một cảnh sắc: mái ngói giữ nắng, cột son giữ bóng, mặt nước giữ màu trời xưa. Huế lặng lẽ đẹp như thế. Và từ nét lặng ấy, chúng tôi ngỏ lời mời bạn bước vào một cuộc gặp với văn hóa Việt Nam.",
      "gate.body": "Hội Lưu học sinh Việt Nam trân trọng mời bạn đến với Chạm Việt — một cuộc hẹn nhỏ với văn hóa Việt Nam. Ai xa quê thì tìm về những điều thân thuộc, ai mới đến thì mở ra những điều mới mẻ. Đường đi khác nhau, chỉ mong điểm đến là một: chúng ta, gần nhau hơn.",
      "gate.cta": "Mở tiếp lời mời",

      "stat.0": "Chặng mở lời",
      "stat.1": "Sắc màu khám phá",
      "stat.2": "Cuộc hẹn cùng nhau",
      "stat.3": "Điều để nhớ",

      "pathways.chapter": "02 — Những sắc màu mang theo từ quê nhà ",
      "pathways.note": "Cùng khám phá",

      "card.0.title": "Thanh âm Việt",
      "card.0.note": "Lắng nghe",
      "card.0.caption": "Một giai điệu ngân lên, một miền văn hóa mở ra",

      "card.1.title": "Hương vị quê nhà",
      "card.1.note": "Cảm nhận",
      "card.1.caption": "Một hương vị thoảng qua, một miền quê hiện về",

      "card.2.title": "Những cuộc gặp",
      "card.2.note": "Kết nối",
      "card.2.caption": "Từ một lời chào, thành một điều đáng nhớ",

      "lessons.chapter": "03 — Một ngày tôn vinh hồn Việt",
      "lessons.note": "24/11 · Ngày Văn hóa Việt Nam",
      "lessons.heading": "Nếp xưa còn đó. Hồn Việt tiếp lời.",
      "lessons.intro": "Ngày 24 tháng 11 hằng năm là Ngày Văn hóa Việt Nam, gắn với dấu mốc Hội nghị Văn hóa toàn quốc đầu tiên năm 1946. Đây là dịp tôn vinh những giá trị làm nên bản sắc dân tộc, để di sản được gìn giữ, tiếp nối và lan tỏa trong đời sống hôm nay. Tiếp nối tinh thần ấy, Chạm Việt mời bạn gặp một Việt Nam gần gũi qua tiếng hát, hương vị và những câu chuyện được sẻ chia — để giữa Trùng Khánh, một nét quê nhà vẫn ngân vang.",

      "note.0.title": "Từ những người con đất Việt",
      "note.0.note": "Hội Lưu học sinh Việt Nam tại Đại học Trùng Khánh",
      "note.0.body": "Mang theo tiếng Việt và tình quê đến Trùng Khánh, chúng tôi gửi một lời mời gặp gỡ. Qua Chạm Việt, mong bạn cảm nhận một phần quê hương chúng tôi — trong câu hát, hương vị và sự nồng hậu của những người bạn Việt Nam.",
      "note.0.pause": "Có bạn, cuộc gặp thêm trọn vẹn",

      "note.1.title": "Hẹn vào ngày ấy",
      "note.1.note": "19.12.2026 · 13:30–16:30 · Giờ Trung Quốc (UTC+8)",
      "note.1.body": "Một buổi trưa tháng Mười Hai, mình hẹn nhau giữa những ngày đông Trùng Khánh. Đến nghe một câu hát, nếm một hương vị quen, cùng sẻ chia chút ấm áp từ phương Nam.",
      "note.1.pause": "Dành nhau một chiều, giữ lại một niềm vui",

      "note.2.title": "Nơi mình gặp nhau",
      "note.2.note": "Phòng 406 · Học viện Chủ nghĩa Mác · Khu A · Đại học Trùng Khánh",
      "note.2.body": "Giữa Trùng Khánh, chúng mình dành một góc nhỏ cho sắc màu Việt Nam. Mong từ nhiều lối đến, bạn sẽ tìm thấy nơi đây một câu chuyện mới, một người bạn mới và chút thân tình để mang về.",
      "note.2.pause": "Khác những lối đi, chung một điểm hẹn",

      "note.3.title": "Những điều đang chờ",
      "note.3.note": "Gặp gỡ · Khám phá · Sẻ chia",
      "note.3.body": "Văn hóa sống trong lời ca, trong hương vị, trong những điều bình dị được trao truyền. Chạm Việt mời bạn cùng lắng nghe, khám phá và góp câu chuyện của mình vào cuộc gặp. Khám phá lịch trình bên dưới và chọn những trải nghiệm bạn mong chờ.",
      "note.3.pause": "Bạn đến, câu chuyện thêm một người kể",

      "note.4.title": "Một lời hồi đáp, một chỗ hẹn dành bạn",
      "note.4.note": "Vui lòng đăng ký trước khi tham dự",
      "note.4.body": "Để tham dự Chạm Việt, bạn cần hoàn tất biểu mẫu đăng ký tại mục “Hẹn gặp” bên dưới. Mỗi lời xác nhận giúp chúng tôi chuẩn bị chu đáo hơn cho cuộc gặp. Gửi đăng ký và đợi email xác nhận nhé — chúng mình mong được đón bạn!",
      "note.4.pause": "Đừng chỉ lưu lời mời, nhớ gửi lời hồi đáp",

      "closing.chapter": "04 — Hẹn gặp tại Chạm Việt",
      "closing.heading": "Kính mời",
      "closing.body": "Qua những mái ngói chiều Huế, lời mời đã đến bên bạn. Giờ chỉ mong được gặp nhau ngoài màn hình — cùng nghe, cùng kể, cùng giữ lại một kỷ niệm Việt Nam giữa Trùng Khánh. Hãy hoàn tất đăng ký bên dưới để chúng tôi chuẩn bị đón bạn nhé.",
      "closing.cta": "Đọc lại lời mời",

      "footer.intro": "Từ một chiều vàng son đất Huế, gửi bạn lời mời đến với Chạm Việt. Mong giữa Trùng Khánh, chúng ta có một ngày gần nhau hơn — qua câu hát, hương quê và những chuyện kể về Việt Nam.",

      "footer.chapters": "Theo lời mời",
      "footer.details": "Chạm vào nét Việt",
      "footer.return": "Hẹn cùng bạn",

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

      "footer.copyright": "© 2026 Chạm Việt · Hội Lưu học sinh Việt Nam tại Đại học Trùng Khánh",
      "footer.motto": "Một nét Việt. Một lời mời. Một cuộc gặp",
      "footer.location": "Đại học Trùng Khánh",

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

      "rsvp.title": "Confirm your attendance",
      "rsvp.intro": "Please leave your details so we can prepare a warm welcome for you.",
      "rsvp.name": "Full name",
      "rsvp.wechat": "WeChat ID",
      "rsvp.phone": "Phone number",
      "rsvp.email": "Email",
      "rsvp.question": "Is there anything you would like to ask the organizers?",
      "rsvp.required": "Required",
      "rsvp.optional": "",
      "rsvp.phoneHint": "You may include a country code, for example +84 912 345 678.",
      "rsvp.submit": "Submit registration",
      "rsvp.sending": "Sending…",
      "rsvp.not_open": "Registration is not open yet. Please check back later.",
      "rsvp.registered": "We have received your registration. See you at the event!",
      "rsvp.mailDelayed": "Your registration has been saved. Your confirmation email is awaiting processing; you do not need to register again.",
      "rsvp.test": "Registration saved in test mode. No confirmation email was sent.",
      "rsvp.already_registered": "This email is already registered. There is no need to submit again. Please contact the organizers if you need help.",
      "rsvp.invalid_request": "Please check the details you entered.",
      "rsvp.request_conflict": "This submission ID has already been used for different details. Please reload the page before submitting new information.",
      "rsvp.busy": "The system is busy. Please try again; the details you entered have been kept.",
      "rsvp.unconfirmed": "We have not yet received confirmation that your registration was saved. Please submit again; the system will check to prevent duplicate registrations.",
      "rsvp.server_error": "We cannot confirm your registration at the moment. Please try again later; the details you entered have been kept.",
      "rsvp.nameError": "Please enter your full name (up to 120 characters).",
      "rsvp.emailError": "Please enter a valid email address.",
      "rsvp.phoneError": "Please check your phone number. You may include a + sign and country code.",
      "rsvp.lengthError": "This entry exceeds the allowed length.",
      "rsvp.validation": "Please check the highlighted fields.",

      "music.play": "Play background music",
      "music.pause": "Turn off background music",
      "music.loading": "Loading music…",
      "music.error": "Music could not be played. You can try again.",

      "meta.title": "Chạm Việt — Vietnamese Cultural Festival",
      "meta.description": "From the golden splendour of Huế, an invitation to discover Vietnamese culture. Chạm Việt warmly invites you to meet, explore and share.",

      "brand.name": "CHẠM VIỆT",
      "brand.tagline": "VIETNAMESE CULTURAL FESTIVAL",
      "brand.word": "Imperial City\nHuế",

      "pre.title": "A touch of Vietnam, an invitation",
      "pre.loading": "Gently opening an invitation",

      "nav.label": "Explore the invitation",
      "menu.open": "Open invitation menu",
      "menu.close": "Close invitation menu",

      "language.label": "Language",
      "language.changed": "Switched to English",

      "nav.gate": "An invitation",
      "nav.pathways": "Chạm Việt",
      "nav.lessons": "Our gathering",
      "nav.eternity": "See you there",

      "hero.chapter": "The Vietnamese Students Association warmly invites you",
      "hero.line1": "A touch of Vietnam.",
      "hero.line2": "An invitation.",
      "hero.line3": "A moment together.",
      "hero.intro": "Let an afternoon in Huế set the scene for our invitation. Come closer to the sounds, flavours and stories that bring Vietnam to life.",
      "hero.scroll": "Scroll to open the invitation",
      "hero.side": "An imperial dusk. A golden rendezvous.",

      "chip.0.title": "An invitation",
      "chip.0.body": "From a glimpse of golden splendour, a greeting just for you.",

      "chip.1.title": "Experience Chạm Việt",
      "chip.1.body": "Listen to a melody, remember a flavour, discover a story.",

      "chip.2.title": "Make time for one another",
      "chip.2.body": "A little time to meet and grow closer.",

      "chip.3.title": "See you there",
      "chip.3.body": "Close the invitation and let new memories begin.",

      "preview.label": "Explore the invitation in the evening glow of the imperial city of Huế",
      "preview.title": "Dreamlike Huế",
      "preview.caption": "A golden afternoon, a new encounter",

      "gate.chapter": "01 — An invitation for you",
      "gate.note": "Welcome",
      "gate.heading": "The beauty of Huế. An invitation from the heart.",
      "gate.lead": "Sometimes a greeting begins with a scene: tiled roofs holding the sunlight, vermilion columns holding shadows, water holding the colours of an age-old sky. Such is the quiet beauty of Huế. From that stillness, we invite you to an encounter with Vietnamese culture.",
      "gate.body": "The Vietnamese Students Association warmly invites you to Chạm Việt — an intimate gathering to discover Vietnamese culture. For those far from home, a return to the familiar; for those discovering Vietnam, something new to explore. Wherever our paths begin, we hope they lead us to the same place: a little closer to one another.",
      "gate.cta": "Continue the invitation",

      "stat.0": "Chapters of welcome",
      "stat.1": "Colours to discover",
      "stat.2": "Gathering together",
      "stat.3": "Things to remember",

      "pathways.chapter": "02 — Colours brought from home",
      "pathways.note": "Discover together",

      "card.0.title": "Sounds of Vietnam",
      "card.0.note": "Listen",
      "card.0.caption": "A melody rises, a world of culture unfolds",

      "card.1.title": "A taste of home",
      "card.1.note": "Experience",
      "card.1.caption": "A hint of flavour brings a place called home to mind",

      "card.2.title": "Encounters",
      "card.2.note": "Connect",
      "card.2.caption": "A simple hello becomes something to remember",

      "lessons.chapter": "03 — A day to celebrate the spirit of Vietnam",
      "lessons.note": "24 November · Vietnam Culture Day",
      "lessons.heading": "Traditions endure. The spirit of Vietnam lives on.",
      "lessons.intro": "Observed each year on 24 November, Vietnam Culture Day recalls the first National Cultural Conference in 1946. It is an occasion to celebrate the values that shape our national identity, keeping our heritage alive and passing it on through everyday life. In that spirit, Chạm Việt invites you to discover a Vietnam that feels close — through songs, flavours and shared stories — so that here in Chongqing, a little of home continues to resonate.",

      "note.0.title": "From the hearts of Vietnam",
      "note.0.note": "Vietnamese Students Association at Chongqing University",
      "note.0.body": "We have brought our language and our love of home to Chongqing, and now we invite you to come together. Through Chạm Việt, we hope you will discover a little of our homeland — in its songs, its flavours and the warmth of your Vietnamese friends.",
      "note.0.pause": "Your presence makes our gathering complete",

      "note.1.title": "Save the date",
      "note.1.note": "19 December 2026 · 13:30–16:30 · China Standard Time (UTC+8)",
      "note.1.body": "On a December afternoon, let us meet amid the winter days of Chongqing. Come for a song, a familiar flavour and a little warmth from the south to share.",
      "note.1.pause": "An afternoon together, a happy memory to keep",

      "note.2.title": "Where we will meet",
      "note.2.note": "Room 406 · School of Marxism · Campus A · Chongqing University",
      "note.2.body": "Here in Chongqing, we are making a little space for the colours of Vietnam. Wherever you come from, we hope you will find a new story, a new friend and a little warmth to take home.",
      "note.2.pause": "Different paths, one meeting place",

      "note.3.title": "What awaits you",
      "note.3.note": "Meet · Explore · Share",
      "note.3.body": "Culture lives in songs, in flavours and in the everyday things passed from one generation to the next. Chạm Việt invites you to listen, explore and bring your own story to our gathering. Explore the programme below and discover what you look forward to most.",
      "note.3.pause": "With you, our story gains another voice",

      "note.4.title": "Your reply, a place for you",
      "note.4.note": "Registration is required before attending",
      "note.4.body": "To attend Chạm Việt, please complete the registration form in the “See you there” section below. Each confirmation helps us prepare a more thoughtful welcome. Submit your registration and look out for your confirmation email — we look forward to seeing you!",
      "note.4.pause": "Keep the invitation — and remember to reply",

      "closing.chapter": "04 — See you at Chạm Việt",
      "closing.heading": "You are warmly invited",
      "closing.body": "Across the rooftops of Huế in the afternoon light, our invitation has found its way to you. Now we hope to meet beyond the screen — to listen, share stories and make a memory of Vietnam here in Chongqing. Please complete the registration below so we can prepare to welcome you.",
      "closing.cta": "Read the invitation again",

      "footer.intro": "From a golden afternoon in Huế, we send you an invitation to Chạm Việt. Here in Chongqing, may we spend a day growing closer — through songs, the flavours of home and stories of Vietnam.",

      "footer.chapters": "Follow the invitation",
      "footer.details": "A touch of Vietnam",
      "footer.return": "Until we meet",

      "footer.chapter.0": "An invitation for you",
      "footer.chapter.1": "Colours of Vietnam",
      "footer.chapter.2": "Gathering details",
      "footer.chapter.3": "The invitation remains open",

      "footer.detail.0": "Huế opens the invitation",
      "footer.detail.1": "Sounds of Vietnam",
      "footer.detail.2": "A taste of home",
      "footer.detail.3": "Encounters",

      "footer.return.0": "Opening words",
      "footer.return.1": "Time and venue",
      "footer.return.2": "A closing invitation",

      "footer.copyright": "© 2026 Chạm Việt · Vietnamese Students Association at Chongqing University",
      "footer.motto": "A touch of Vietnam. An invitation. A moment together.",
      "footer.location": "Chongqing University",

      "rail.label": "Invitation navigation",
      "rail.0": "Open the invitation",
      "rail.1": "01 — An invitation",
      "rail.2": "02 — Colours of Vietnam",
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
      "rsvp.intro": "请留下您的信息，以便主办方为您的到来做好周到的准备。",
      "rsvp.name": "姓名",
      "rsvp.wechat": "微信号",
      "rsvp.phone": "电话号码",
      "rsvp.email": "电子邮箱",
      "rsvp.question": "您有什么问题想咨询主办方？",
      "rsvp.required": "必填",
      "rsvp.optional": "",
      "rsvp.phoneHint": "可填写国际区号，例如 +84 912 345 678。",
      "rsvp.submit": "提交报名",
      "rsvp.sending": "正在提交…",
      "rsvp.not_open": "报名尚未开放，请稍后再来。",
      "rsvp.registered": "您的报名已收到，期待在活动现场与您相见！",
      "rsvp.mailDelayed": "您的报名已保存，确认邮件尚待处理，无需再次报名。",
      "rsvp.test": "报名已在测试模式下保存，未发送确认邮件。",
      "rsvp.already_registered": "此邮箱已经报名，无需再次提交。如需帮助，请联系主办方。",
      "rsvp.invalid_request": "请检查您填写的信息。",
      "rsvp.request_conflict": "此提交编号已用于其他报名信息。如需提交新信息，请先刷新页面。",
      "rsvp.busy": "系统繁忙，请重试。您填写的信息已保留。",
      "rsvp.unconfirmed": "尚未收到报名保存成功的确认。请再次提交，系统会检查并避免重复报名。",
      "rsvp.server_error": "暂时无法确认报名，请稍后重试。您填写的信息已保留。",
      "rsvp.nameError": "请填写姓名（最多120个字符）。",
      "rsvp.emailError": "请填写有效的电子邮箱地址。",
      "rsvp.phoneError": "请检查电话号码，支持加号和国际区号。",
      "rsvp.lengthError": "填写的内容超出允许长度。",
      "rsvp.validation": "请检查标出的项目。",

      "music.play": "播放背景音乐",
      "music.pause": "关闭背景音乐",
      "music.loading": "音乐加载中…",
      "music.error": "暂时无法播放音乐，您可以重试。",

      "meta.title": "Chạm Việt — 越南文化节",
      "meta.description": "借顺化古都的灿然风华，开启一场越南文化之约。Chạm Việt 诚邀您一同相聚、探索与分享。",

      "brand.name": "CHẠM VIỆT",
      "brand.tagline": "越南文化节",
      "brand.word": "古都\n顺化",

      "pre.title": "一抹越南风情，一份诚挚邀请",
      "pre.loading": "轻启一场相约",

      "nav.label": "探索邀请函",
      "menu.open": "打开邀请函菜单",
      "menu.close": "关闭邀请函菜单",

      "language.label": "语言",
      "language.changed": "已切换为中文",

      "nav.gate": "诚挚相邀",
      "nav.pathways": "Chạm Việt",
      "nav.lessons": "相聚之约",
      "nav.eternity": "期待相见",

      "hero.chapter": "越南留学生会 — 诚挚邀请",
      "hero.line1": "一抹越南风情。",
      "hero.line2": "一份诚挚邀请。",
      "hero.line3": "一场温暖相聚。",
      "hero.intro": "借顺化的一城暮色，向您发出邀请。愿您走近那些声韵、风味与故事，感受越南文化的缤纷色彩。",
      "hero.scroll": "向下滚动，开启邀请",
      "hero.side": "古都暮色，风华之约",

      "chip.0.title": "诚挚相邀",
      "chip.0.body": "借一抹古都风华，向您送上一声问候。",

      "chip.1.title": "走近 Chạm Việt",
      "chip.1.body": "听一段旋律，记住一种滋味，开启一个故事。",

      "chip.2.title": "为彼此留一场相聚",
      "chip.2.body": "留一段时光相见，让彼此更近一些。",

      "chip.3.title": "期待相见",
      "chip.3.body": "合上邀请的篇章，开启值得珍藏的回忆。",

      "preview.label": "在古都顺化的暮色中，读一份诚挚邀请",
      "preview.title": "诗意顺化",
      "preview.caption": "一城暮色映风华，一场新约待相逢",

      "gate.chapter": "01 — 给您的一封邀请",
      "gate.note": "诚挚相邀",
      "gate.heading": "借顺化之美，寄一份深情。",
      "gate.lead": "有些问候，从一处风景开始：瓦顶留住余晖，朱柱留住光影，水面映着古都的天色。顺化的美，就这样静静流淌。我们也从这份静美中，邀您走进一场与越南文化的相遇。",
      "gate.body": "越南留学生会诚邀您来到 Chạm Việt，赴一场与越南文化的小小约会。远离家乡的人，可以重温熟悉的点滴；初次走近越南的人，可以发现未曾见过的精彩。虽从不同的地方出发，只愿最终抵达同一处：让我们离彼此更近一些。",
      "gate.cta": "继续读这份邀请",

      "stat.0": "邀约篇章",
      "stat.1": "待寻的文化色彩",
      "stat.2": "共同的相约",
      "stat.3": "值得铭记的点滴",

      "pathways.chapter": "02 — 从家乡带来的文化色彩",
      "pathways.note": "一起探索",

      "card.0.title": "越南之声",
      "card.0.note": "聆听",
      "card.0.caption": "一曲旋律响起，一方文化徐徐展开",

      "card.1.title": "家乡风味",
      "card.1.note": "感受",
      "card.1.caption": "一缕熟悉的滋味，唤起一方故乡",

      "card.2.title": "相遇时光",
      "card.2.note": "相知",
      "card.2.caption": "从一声问候，成为一段难忘的回忆",

      "lessons.chapter": "03 — 致敬越南文化的一天",
      "lessons.note": "11月24日 · 越南文化日",
      "lessons.heading": "旧俗流传，文脉续写。",
      "lessons.intro": "每年11月24日是越南文化日，这一日期承载着1946年首届全国文化会议召开的历史记忆。这一天，我们致敬塑造民族认同的文化价值，让文化遗产在当代生活中得到守护、传承与传播。怀着同样的心意，Chạm Việt 邀您在歌声、风味与彼此分享的故事中，走近一个亲切可感的越南——让一缕乡音，也在重庆回响。",

      "note.0.title": "来自越南学子的心意",
      "note.0.note": "重庆大学越南留学生会",
      "note.0.body": "带着越南的语言与对故乡的眷恋来到重庆，我们向您发出一份相聚的邀请。愿通过 Chạm Việt，您能在歌声、风味以及越南朋友的热情中，感受到我们家乡的一份美好。",
      "note.0.pause": "有您在，相聚更圆满",

      "note.1.title": "把这一天留给相聚",
      "note.1.note": "2026年12月19日 · 13:30–16:30 · 北京时间（UTC+8）",
      "note.1.body": "十二月的一个午后，我们相约在重庆的冬日里。来听一曲歌，品一口熟悉的滋味，一同分享来自南方的暖意。",
      "note.1.pause": "共度一个午后，留下一份欢喜",

      "note.2.title": "我们相见的地方",
      "note.2.note": "重庆大学A区 · 马克思主义学院 · 406室",
      "note.2.body": "在重庆，我们为越南的文化色彩留出一个小小的空间。无论您从哪里来，愿您都能在这里遇见一个新故事、结识一位新朋友，再带着一份温暖离开。",
      "note.2.pause": "来路不同，相约于此",

      "note.3.title": "等您来发现",
      "note.3.note": "相聚 · 探索 · 分享",
      "note.3.body": "文化，藏在歌声里、风味里，也藏在代代相传的日常点滴里。Chạm Việt 邀您一同聆听、探索，也把您的故事带到这场相聚中。查看下方活动安排，发现您最期待的体验。",
      "note.3.pause": "您的到来，让故事多一个讲述者",

      "note.4.title": "一份回音，为您留一场相约",
      "note.4.note": "参加活动须提前报名",
      "note.4.body": "参加 Chạm Việt，请务必填写下方“期待相见”栏目中的报名表。每一份确认，都让我们能为相聚准备得更周到。提交报名后，请留意确认邮件——我们期待您的到来！",
      "note.4.pause": "收藏邀请，也别忘了回复",

      "closing.chapter": "04 — 相约 Chạm Việt",
      "closing.heading": "诚挚邀请",
      "closing.body": "越过顺化暮色中的重重屋瓦，这份邀请已来到您身边。此刻，更盼着在屏幕之外与您相见——一起聆听、讲述，在重庆留下一段关于越南的回忆。请填写下方报名表，让我们为迎接您做好准备。",
      "closing.cta": "重读这份邀请",

      "footer.intro": "从顺化风华流转的一个午后，向您寄出 Chạm Việt 的邀请。愿在重庆，我们能因歌声、家乡的风味与越南的故事，共度一日，让彼此更近一些。",

      "footer.chapters": "循着邀请",
      "footer.details": "触摸越南风情",
      "footer.return": "与您相约",

      "footer.chapter.0": "给您的一封邀请",
      "footer.chapter.1": "越南的文化色彩",
      "footer.chapter.2": "相聚信息",
      "footer.chapter.3": "邀请仍为您敞开",

      "footer.detail.0": "借顺化之美开篇",
      "footer.detail.1": "越南之声",
      "footer.detail.2": "家乡风味",
      "footer.detail.3": "相遇时光",

      "footer.return.0": "开篇寄语",
      "footer.return.1": "时间与地点",
      "footer.return.2": "篇末之约",

      "footer.copyright": "© 2026 Chạm Việt · 重庆大学越南留学生会",
      "footer.motto": "一抹越南风情。一份诚挚邀请。一场温暖相聚。",
      "footer.location": "重庆大学",

      "rail.label": "邀请函导航",
      "rail.0": "开启邀请",
      "rail.1": "01 — 诚挚相邀",
      "rail.2": "02 — 越南风情",
      "rail.3": "03 — 相聚之约",
      "rail.4": "04 — 期待相见",
      "rail.5": "篇末寄语",

      "language.native.vi": "Tiếng Việt",
      "language.native.en": "English",
      "language.native.zh": "中文"
    }
  };

  for (const lang of Object.keys(dictionary)) Object.assign(dictionary[lang], window.HueProgrammeData.dictionary[lang]);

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

        const lines = t(el.dataset.i18n)
          .split(/\r?\n/)
          .filter(line => line.trim());

        lines.forEach((line, index) => {
          const span = document.createElement('span');

          span.textContent = line;
          span.className =
            lines.length > 1 && index === 0
              ? 'word-fb-kicker'
              : 'word-fb-main';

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

  // The hero word needs one weight in the selected language, not every dictionary.
  const initialWordFont=document.fonts.load(language==='zh'?'700 320px HueChinese':'600 320px HueSans',dictionary[language]['brand.word']);
  const fontsReady=new Promise(resolve=>{
    const timer=setTimeout(resolve,2000);
    initialWordFont.then(()=>{clearTimeout(timer);resolve();},()=>{clearTimeout(timer);resolve();});
  });
  document.fonts.addEventListener('loadingdone',()=>{
    if(window.HueExperience)window.HueExperience.translate(window.HueExperience.capture());
  });

  function setLanguage(next) {
    if (!Object.hasOwn(dictionary, next) || next === language) {
      return;
    }

    const state = window.HueExperience?.capture();
    const currentRevision = ++revision;
    language = next;
    paint();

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
