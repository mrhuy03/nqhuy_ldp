# Landing page NQH

Chạy `npm install` và `npm run dev` trong folder này. Dùng `npm run typecheck` để kiểm tra TypeScript và `npm run build` để xuất trang vào `dist/`.

| Cảnh | Vị trí sửa |
| --- | --- |
| A1 — Mở đầu | `src/App.tsx` có tiêu đề chính. Menu và logo nằm đầu khối A trong `glyph-fan-motion-template.tsx`. |
| A2 — Ảnh tản ra | Tìm chú thích A2 trong `glyph-fan-motion-template.tsx` để sửa tiêu đề phụ, mô tả và nút. |
| A3 — Quạt ảnh | Dùng chung danh sách `CARDS` với A1 và A2. Tám ảnh dự án nằm ở `public/portfolio-media/project-01.jpg` đến `project-08.jpg`. |
| A4 — Thiết bị | Tìm chú thích A4 trong `glyph-fan-motion-template.tsx` để sửa chữ. Ảnh thiết bị vẫn dùng ảnh mẫu. |
| B — Năng lực | Tiêu đề xuất hiện một lần ở cuối A4. `capabilities-section.tsx` chứa bốn thẻ và gọi phần hồ sơ BKE. `card-deal.tsx` xử lý chuyển động chia thẻ khi cuộn. |
| C — Lời nhận xét | Tìm chú thích C để sửa tiêu đề và danh sách `NOTES` để sửa nội dung nhận xét. |
| D — Liên hệ | `contact-gallery-section.tsx` chứa số Zalo, các kênh liên hệ và ảnh lấy từ hồ sơ BKE. Thêm URL tài khoản vào `channels` để bật TikTok hoặc LinkedIn. |

Các component nằm trong `src/components/ui/`. Phần hồ sơ trắng cuối B nằm ở `bke-profile-section.tsx`. Để thêm ảnh vào slide BKE, đặt ảnh trong `public/portfolio-media/` rồi thêm tên file và mô tả vào danh sách `bkePhotos`. Muốn đặt thêm một khối cuộn giữa B và C, chèn sau `<CapabilitiesSection />` trong `glyph-fan-motion-template.tsx`. Muốn thêm một khối cuối trang, đặt ngay sau `<ContactGallerySection />` trong cùng file.

Bản này phát triển từ Glyph Fan Motion Template của Kedhareswer Naidu theo giấy phép MIT trong `LICENSE`.
