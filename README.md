# รายงานคุณภาพน้ำ กปภ.สาขาบ้านบึง

React + Vite + Cloudflare Pages Functions อ่านข้อมูลจาก Google Sheets ผ่าน Service Account
ชีตตั้งเป็น "จำกัดสิทธิ์" ได้ · เบราว์เซอร์ไม่เห็น Sheet ID หรือ key · แคชฝั่ง server 5 นาที

```
เบราว์เซอร์ ──/api/water──▶ Cloudflare Function ──(Service Account)──▶ Google Sheets API
```

## 1. ตั้งค่า Google (ทำครั้งเดียว)
1. https://console.cloud.google.com → สร้าง Project ใหม่
2. APIs & Services → Library → เปิด **Google Sheets API**
3. IAM & Admin → Service Accounts → Create (ไม่ต้องให้ role ใด ๆ)
4. เข้า Service Account → Keys → Add key → JSON → ได้ไฟล์ .json (**เก็บให้ดี ห้าม push ขึ้น GitHub**)
5. เปิด Google Sheet → แชร์ → ใส่อีเมล `...@....iam.gserviceaccount.com` สิทธิ์ **ผู้มีสิทธิ์อ่าน**
6. การเข้าถึงทั่วไป → เปลี่ยนเป็น **จำกัด**

## 2. รันในเครื่อง
```bash
npm install
cp .dev.vars.example .dev.vars    # แล้วใส่ SHEET_ID และ GOOGLE_SA_KEY (JSON บรรทัดเดียว)
npm run dev:api                   # terminal 1: build + รัน worker ที่ :8788
npm run dev                       # terminal 2: หน้าเว็บ http://localhost:5173 (ส่ง /api ไป :8788)
```
แปลง key เป็นบรรทัดเดียว: `node -e "console.log(JSON.stringify(require('./key.json')))"`

## 3. Deploy Cloudflare Workers
- Workers & Pages → Create → Workers → Import a repository → เลือก repo
- Build command `npm run build` · Deploy command `npx wrangler deploy`
- ชื่อ Worker ต้องตรงกับ `name` ใน `wrangler.toml` (`pwa-water-quality`)
- Settings → Variables and Secrets เพิ่มเป็น **Secret**:
  - `GOOGLE_SA_KEY` = เนื้อหาไฟล์ key JSON ทั้งไฟล์ (บรรทัดเดียว ไม่ต้องมี ' ครอบ)
  - `SHEET_ID` = ID ของชีต
  - `SHEET_RANGE` / `METALS_RANGE` (ไม่บังคับ)
- หรือ deploy จากเครื่อง: `npx wrangler login` แล้ว `npm run deploy`
  และตั้ง secret ด้วย `npx wrangler secret put GOOGLE_SA_KEY`

โครงสร้าง: `worker/index.js` รับทุก request → `/api/water` ไปที่ `functions/api/water.js` ส่วนอื่นเสิร์ฟไฟล์จาก `dist/`

## ตั้งค่าอื่น
- ชื่อพารามิเตอร์ / เกณฑ์มาตรฐาน: `src/config.js`
- ลำดับคอลัมน์ / การแปลงวันที่: `functions/_lib/parse.js`
- เวลาแคช: `CACHE_SEC` ใน `functions/api/water.js`

## รูปแบบข้อมูลในชีต
A วันที่ · B สถานี · C ความขุ่น · D pH · E คลอรีน (น้ำประปาถังน้ำใส)
วันที่รองรับวันที่จริงของ Sheets หรือข้อความ `27 พ.ย. 26`, `2 ธ.ค. 69`, `2/12/2569` (ปี 2 หลัก: 00–49 = ค.ศ., 50–99 = พ.ศ.)
