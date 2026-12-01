# 🐼 Bé Học Tiếng Trung — 学中文

Ứng dụng web học tiếng Trung cho bé: vừa học vừa chơi, đủ 4 kỹ năng **Nghe – Nói – Đọc – Viết**.
Sản phẩm của **Hanadola Media & Technology**.

## Tính năng
- 24 bài học chia 4 cấp (Mầm → Chồi → Hoa → Cây), mỗi bài 5 bước: Nghe, Nói, Đọc, Viết, Kiểm tra
- Kho **5000 câu** giao tiếp có pinyin, cách đọc kiểu tiếng Việt, nghĩa tiếng Việt, đọc mẫu chuẩn
- 14 hội thoại tình huống, có chế độ đóng vai (mỗi vai một giọng: trẻ con, đàn ông, phụ nữ)
- Tập viết chữ Hán theo thứ tự nét (Hanzi Writer)
- 12 trò chơi, hệ thống sao ⭐, sticker, huy hiệu
- **Giọng đọc chuẩn bằng file MP3** (Microsoft Neural) — nghe được trên mọi máy, kể cả máy không cài giọng tiếng Trung
- Lời khen tiếng Việt, hiệu ứng âm thanh vui nhộn, nhạc nền (bật/tắt bằng nút 🎵)
- Lưu tên và tiến độ của từng bé ngay trên trình duyệt (localStorage)
- Cài được như app trên điện thoại / máy tính bảng (PWA)

## Cấu trúc
```
index.html              Trang chính
css/style.css           Giao diện
js/core.js              Dữ liệu: từ vựng, 5000 câu, hội thoại, bộ chuyển phiên âm
js/app.js               Toàn bộ màn hình, trò chơi, phần thưởng, âm thanh
audio/index.json        Bảng tra: văn bản → tên file MP3
audio/zh/*.mp3          Phát âm tiếng Trung (giọng chuẩn + giọng các vai trong hội thoại)
audio/vi/*.mp3          Lời khen tiếng Việt
tools/export_texts.js   Xuất mọi câu/từ/chữ cần đọc ra JSON
tools/gen_audio.py      Tạo file MP3 bằng edge-tts
sw.js                   Service worker (chạy offline sau lần mở đầu, lưu MP3 khi đã nghe)
manifest.webmanifest    Cấu hình cài đặt như app
icons/                  Biểu tượng app
vercel.json             Cấu hình Vercel (cho phép micro, cache)
```
Không cần build, không cần npm — đây là trang web tĩnh.

## Âm thanh
### Phát âm (MP3)
Hàm `say()` trong `js/app.js` tra `audio/index.json`:
1. Có file MP3 → phát bằng `new Audio()`. Nút 🐢 phát chậm 0.7× nhưng giữ nguyên cao độ giọng.
2. Không có MP3 (ví dụ chữ bé tự gõ ở phần Tập viết) hoặc mất mạng → dùng giọng đọc của máy (`speechSynthesis`).

Âm thanh được "mở khóa" ở lần chạm đầu tiên nên iPhone/Android phát được ngay.

| Nhóm | Giọng | Dùng cho |
|---|---|---|
| `zh` | zh-CN-XiaoxiaoNeural | Mọi từ, câu, chữ; vai phụ nữ trong hội thoại |
| `child` | zh-CN-XiaoyiNeural | Vai trẻ con (👦 👧 🧒) |
| `man` | zh-CN-YunjianNeural | Vai đàn ông (👨 🤵 👮 🧑‍⚕️ 🧑‍🌾) |
| `vi` | vi-VN-HoaiMyNeural | Lời khen tiếng Việt (`VIP` trong app.js) |

### Tạo lại file MP3 (khi thêm câu mới vào core.js)
Cần **Python 3** và **Node.js**:
```bash
pip install edge-tts
python tools/gen_audio.py          # chỉ tạo file còn thiếu, chạy lại bao nhiêu lần cũng được
python tools/gen_audio.py --jobs 4 # giảm số luồng nếu mạng yếu
```
Tên file = 8 ký tự đầu của mã md5 văn bản (giọng vai: md5 của `vai|văn bản`). Script tự thử lại khi lỗi mạng
và cuối cùng ghi lại `audio/index.json`. Sau đó đổi `VERSION` trong `sw.js`.

### Hiệu ứng & nhạc nền
Tạo trực tiếp bằng Web Audio API (không cần tải file, không lo bản quyền): chuông khi đúng, tiếng "boing" nhẹ khi sai,
bấm nút, bóng nổ, lật thẻ, tiếng xu khi nhận sao, mở quà, chiến thắng (kèn + vỗ tay + reo hò).
Nhạc nền mặc định **tắt**; bật bằng nút 🎵 trên thanh trên cùng hoặc trong ⚙️. Khi đang phát âm, nhạc tự nhỏ đi.

## Chạy thử trên máy
```bash
npx serve .
# hoặc
python -m http.server 8000
```

## Đưa lên GitHub + Vercel
1. Tạo repository mới trên GitHub (ví dụ `be-hoc-tieng-trung`) rồi đẩy code lên bằng git:
   ```bash
   git init && git add . && git commit -m "Bé Học Tiếng Trung"
   git branch -M main
   git remote add origin https://github.com/<tài-khoản>/<tên-repo>.git
   git push -u origin main
   ```
   (Thư mục `audio/` có hàng nghìn file nhỏ nên không tải lên qua giao diện web được — hãy dùng git.)
2. Vào https://vercel.com → **Add New… → Project** → chọn repo vừa tạo → **Import**.
3. Framework Preset: **Other**. Build Command & Output Directory: **để trống**. Bấm **Deploy**.
4. Xong! Mỗi lần `git push`, Vercel tự cập nhật trang.

## Cập nhật phiên bản
Khi sửa code, mở `sw.js` và tăng `const VERSION = 'v2'` thành `'v3'`, `'v4'`… để máy đã cài app tự tải bản mới.
(File MP3 đã lưu trên máy được giữ lại qua các phiên bản.)

## Lưu ý
- Nhận giọng nói (chấm phát âm) dùng tốt nhất trên **Chrome** hoặc **Edge**. Safari trên iPhone nhận giọng nói còn hạn chế.
- Chấm phát âm và tải nét chữ cần Internet. File phát âm được lưu lại sau lần nghe đầu nên lần sau nghe được cả khi mất mạng.
