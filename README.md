# QR Nhận Tiền — Vietcombank

PWA tạo mã QR chuyển khoản **Vietcombank** ngay trên thiết bị. Không backend, không gọi API, không lưu lịch sử giao dịch.

## Tính năng

- Nhập số tiền bằng bàn phím số hoặc chip nhanh (20k / 50k / 100k / 200k / 500k).
- Mã QR chuẩn **EMVCo / NAPAS 247 (VietQR)**: quét bằng app ngân hàng là điền sẵn ngân hàng, số tài khoản, số tiền và nội dung.
- Chế độ **QR tĩnh** (không cố định số tiền) để dán cố định hoặc gửi cho nhiều người.
- Tự bỏ dấu tiếng Việt và ký tự đặc biệt trong nội dung chuyển khoản (tối đa 25 ký tự).
- Giữ sáng màn hình khi đang hiển thị QR.
- Đóng QR (nút X, phím Esc hoặc nút Back của điện thoại) là xoá khỏi bộ nhớ, không lưu lại.
- Cài được lên màn hình chính và dùng **hoàn toàn offline** sau lần tải đầu.

## Công nghệ

- Vite + React + TypeScript
- Tailwind CSS v4
- `qrcode` để vẽ QR
- `vite-plugin-pwa` (Workbox) cho manifest + service worker
- Vitest + `jsQR` để test payload và giải mã vòng tròn

## Chạy

```bash
npm install
npm run dev        # http://localhost:5173
npm test           # 20 test cho CRC, payload, sanitize, decode, định dạng tiền
npm run build      # type-check + build + PWA
npm run preview    # chạy bản production
```

## Deploy lên GitHub Pages

- Repo: <https://github.com/vtt132109/qr-nhan-tien>
- App: <https://vtt132109.github.io/qr-nhan-tien/>

Mỗi lần push lên `main`, workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) sẽ chạy test, build với `VITE_BASE_PATH=/<tên-repo>/` rồi deploy lên GitHub Pages. Muốn deploy nơi khác ở root domain (Vercel, Netlify...) thì chỉ cần `npm run build` và đưa thư mục `dist/` lên.

## Cách hoạt động

QR chứa chuỗi EMVCo:

```
00 02 01                     phiên bản
01 02 12|11                  QR động (có tiền) | QR tĩnh
38 ..                        tài khoản thụ hưởng
   00 10 A000000727            GUID của NAPAS
   01 ..                       BIN ngân hàng + số tài khoản
   02 08 QRIBFTTA              chuyển khoản đến tài khoản
53 03 704                    tiền tệ VND
54 ..                        số tiền (chỉ có ở QR động)
58 02 VN                     quốc gia
62 ..                        nội dung chuyển khoản
63 04 XXXX                   CRC-16/CCITT-FALSE
```

- Ngân hàng cố định: **Vietcombank**, BIN `970436`.
- Tên chủ tài khoản **không nằm trong QR** — app ngân hàng tự tra tên qua NAPAS. Tên nhập trong app chỉ để hiển thị.
- Số tài khoản được giữ dạng chuỗi để không mất số `0` ở đầu.

Ví dụ test vector (STK mẫu `0011001234567`, 50.000đ, nội dung `an com`):

```
00020101021238570010A00000072701270006970436011300110012345670208QRIBFTTA
53037045405500005802VN62100806an com63049DDC
```

## Quyền riêng tư

- Toàn bộ xử lý diễn ra trên máy. Không có request nào chứa số tài khoản hay tên.
- Chỉ lưu cấu hình tài khoản trong `localStorage` (`qr-nhan-tien.settings.v1`).
- Không lưu mã QR, số tiền hay lịch sử giao dịch.

## Lưu ý quan trọng

- Nút đóng chỉ xoá mã khỏi **ứng dụng**. Nếu ai đó đã chụp màn hình hoặc lưu ảnh, QR vẫn dùng để chuyển khoản được — nội dung QR là cố định.
- Muốn mã **thật sự hết hiệu lực** hoặc **tự xác nhận tiền đã vào**, cần backend đối soát (Sepay, Casso, PayOS...) và webhook.
- Đây là ứng dụng cá nhân, không phải sản phẩm chính thức của Vietcombank hay NAPAS. Logo Vietcombank thuộc chủ sở hữu tương ứng.

## Cấu trúc

```
src/
  lib/vietqr.ts          dựng payload EMVCo + CRC16 + sanitize
  lib/format.ts          định dạng tiền, che số tài khoản
  lib/vcb.ts             thông tin Vietcombank
  hooks/useSettings.ts   lưu cấu hình vào localStorage
  hooks/useWakeLock.ts   giữ sáng màn hình
  screens/SetupScreen.tsx
  screens/AmountScreen.tsx
  screens/QrScreen.tsx
  components/QrCanvas.tsx
  lib/vietqr.test.ts
scripts/make-icons.ps1   tạo icon PWA (Windows)
```
