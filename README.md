# LORENTZX Queue ✦ ระบบเช็คคิวคอมมิชชันและงานคัสตอม

เว็บแอปพลิเคชันเช็คคิวคอมมิชชันวาดรูปและงานคัสตอมสำหรับร้าน **LORENTZX** ครบทั้งหน้าเช็คคิวฝั่งลูกค้า (`/`) และระบบจัดการหลังบ้านสำหรับเจ้าของร้าน (`/admin`) ในธีม **"ท้องฟ้ากลางคืนสีน้ำเงิน ดาวสีทอง และแกะแห่งความฝัน"** พัฒนาบนสถาปัตยกรรม Cloudflare ล้วน (Cloudflare Workers + Hono + D1 + R2 + Vite + React + TypeScript + Tailwind CSS + Framer Motion)

---

## ✨ ฟีเจอร์หลัก

### ฝั่งลูกค้า (`/`)
- **Loading Screen แกะกระโดดข้ามดาว**: แสดงหน้าโหลดธีมท้องฟ้ากลางคืนพร้อมหลอดโหลดสีทองอย่างน้อย ~1.2 วินาทีก่อน fade เข้าหน้าหลัก
- **กรอบรูปมาสคอตทรงซุ้มโค้งโบราณ**: กรอบทองสไตล์โรโคโค เปลี่ยนรูปได้จากหลังบ้าน (หากยังไม่มีรูปจะแสดงแกะ SVG น่ารักพร้อมป้าย `"รูปน้องมาสคอต"`)
- **การ์ดสถิติและสถานะร้าน**: แสดงรอบคิวถัดไป (`NEXT QUEUE`), วงกลมจำนวนคิวปัจจุบัน, ลูกแก้วดาราศาสตร์แสดงความคืบหน้ารวม (`%` และจำนวนงาน), และป้ายสถานะร้าน (`เปิดรับคิว` / `คิวเต็ม` / `พักรับงาน`)
- **ค้นหาและกรองคิว**: ค้นหาด้วยชื่อลูกค้าหรือเลขคิว พร้อมแท็บกรอง (`ทั้งหมด` / `รอคิว` / `กำลังทำ` / `เสร็จแล้ว`)
- **การ์ดคิวพร้อมหลอดสถานะแกะวิ่งนำ**: แถบสีด้านซ้ายตามสถานะ, ชิปสถานะสีพาสเทล, วันที่สั่งงานและเดดไลน์รูปแบบไทย (`dd/mm/yy` พ.ศ. เช่น `21/11/69`), หลอดความคืบหน้า `0–100%` ที่มีน้องแกะและดาววิ่งนำพร้อมเอฟเฟกต์ shimmer
- **เอฟเฟกต์ดาวทองเด้งตอนคลิก/แตะ**: แตะที่ใดบนหน้าจอก็มีดาวทอง 4–7 ดวงกระจายออกโดยไม่ขวางการกดปุ่ม และเคารพ `prefers-reduced-motion`
- **อัปเดตอัตโนมัติ (Polling)**: ดึงข้อมูลใหม่ทุก 15 วินาทีเมื่อเปิดหน้าเว็บอยู่

### ฝั่งเจ้าของร้าน (`/admin`)
- **ระบบล็อกอินปลอดภัย**: ตรวจสอบรหัสผ่านแบบ Constant-Time (SHA-256 + XOR), ออกเซสชันคุกกี้ `HttpOnly; SameSite=Strict` เซ็นด้วย HMAC-SHA256 (`SESSION_SECRET`) และจำกัดการล็อกอินผิด 5 ครั้ง/10 นาทีต่อ IP ใน D1
- **Dashboard ภาพรวม**: สรุปคิวทั้งหมด/กำลังทำ/รอคิว/เสร็จแล้ว พร้อมกล่องแจ้งเตือน **งานใกล้เดดไลน์ (ภายใน 3 วัน)** และ **งานเลยเดดไลน์**
- **จัดการคิวครบวงจร**: ลงคิวใหม่ (รันเลขคิวอัตโนมัติ แก้ได้), แก้ไขคิว, ข้อมูลส่วนตัว (`ช่องทางติดต่อ`, `ราคา`, `โน้ตภายใน`), Toggle ซ่อนชื่อลูกค้าบนหน้าสาธารณะ, ลากสลับลำดับ (Drag & Drop และปุ่มเลื่อนขึ้น-ลงบนมือถือ), ปรับ `%` ด่วน (`+10%` และสไลเดอร์), เปลี่ยนสถานะด่วน, ทำเครื่องหมายเสร็จ, เก็บเข้าคลัง (`Archive`), และลบแบบ Soft Delete พร้อมยืนยัน
- **จัดการประเภทงาน & สถานะ**: เพิ่ม/แก้ไข/ซ่อน/ลบ/เรียงลำดับประเภทงานและสถานะงาน พร้อมเลือกสีพาสเทลและไอคอนได้เอง
- **ตั้งค่าเว็บ & อัปโหลดมาสคอต**: แก้ชื่อร้าน, ชื่อสำหรับลงคิว (`queue_name`), ข้อความประกาศ, สถานะร้าน, วันที่คิวถัดไป, รูปแบบวันที่, ลิงก์ Facebook/Instagram และอัปโหลดรูปมาสคอตขึ้น Cloudflare R2 (พร้อมช่องวาง URL รูปสำรองกรณีไม่ได้เปิดใช้ R2)

---

## 🛠️ 1. วิธีรันในเครื่อง (Local Development)

### 1.1 ติดตั้ง Dependencies
```bash
npm install
```

### 1.2 ตั้งค่าไฟล์ `.dev.vars` สำหรับรันในเครื่อง
คัดลอกไฟล์ `.dev.vars.example` เป็น `.dev.vars` แล้วกำหนดรหัสผ่านแอดมินและคีย์เซสชัน:
```bash
cp .dev.vars.example .dev.vars
```
ตัวอย่างเนื้อหาใน `.dev.vars`:
```ini
ADMIN_PASSWORD=your-local-admin-password
SESSION_SECRET=your-local-hmac-secret-key-at-least-32-chars
```

### 1.3 สร้างตารางและใส่ข้อมูลตัวอย่างใน Local D1
```bash
npm run db:setup:local
```
*(คำสั่งนี้จะรัน `wrangler d1 migrations apply lorentzx-queue-db --local` ตามด้วย `wrangler d1 execute lorentzx-queue-db --local --file=./seed.sql`)*

### 1.4 เริ่มรัน Dev Server (React + Cloudflare Worker + D1/R2 จำลอง)
```bash
npm run dev
```
- หน้าลูกค้า: `http://localhost:5173/`
- หน้าแอดมิน: `http://localhost:5173/admin`

---

## 🚀 2. วิธี Deploy ขึ้น Cloudflare Workers (ใช้งานจริง)

### ขั้นตอนที่ 1: ล็อกอินเข้าบัญชี Cloudflare
```bash
npx wrangler login
```

### ขั้นตอนที่ 2: สร้างฐานข้อมูล Cloudflare D1
```bash
npx wrangler d1 create lorentzx-queue-db
```
นำค่า `database_id` ที่ได้จากผลลัพธ์ในเทอร์มินัล ไปใส่ในไฟล์ `wrangler.jsonc` ตรงส่วน `d1_databases`:
```jsonc
  "d1_databases": [
    {
      "binding": "DB",
      "database_name": "lorentzx-queue-db",
      "database_id": "<ใส่-database_id-ของคุณที่นี่>",
      "migrations_dir": "migrations"
    }
  ]
```

### ขั้นตอนที่ 3: สร้าง Cloudflare R2 Bucket สำหรับเก็บรูปมาสคอต
```bash
npx wrangler r2 bucket create lorentzx-media
```
> **หมายเหตุ (กรณีบัญชียังไม่ได้เปิดใช้งาน R2)**: หากบัญชี Cloudflare ของคุณยังไม่ได้ผูกบัตรเพื่อเปิดใช้ R2 คุณสามารถลบหรือคอมเมนต์ส่วน `"r2_buckets"` ใน `wrangler.jsonc` ออกได้ ระบบจะยังคงทำงานได้ตามปกติ และคุณสามารถวางลิงก์ URL รูปมาสคอตในหน้าตั้งค่าหลังบ้านแทนการอัปโหลดไฟล์ได้ทันที

### ขั้นตอนที่ 4: รัน Migrations สร้างตารางบน Production D1
```bash
npx wrangler d1 migrations apply lorentzx-queue-db --remote
```
*(คำสั่งนี้จะสร้างตารางพร้อมประเภทงานและสถานะเริ่มต้น โดยไม่เอาข้อมูลคิวสมมติใน `seed.sql` ขึ้น Production)*

### ขั้นตอนที่ 5: ตั้งค่า Secrets บน Production
รันคำสั่งด้านล่างแล้วพิมพ์ค่าจริงเมื่อระบบถาม (ห้ามใส่รหัสผ่านจริงลงใน `wrangler.jsonc`):
```bash
npx wrangler secret put ADMIN_PASSWORD
npx wrangler secret put SESSION_SECRET
```

### ขั้นตอนที่ 6: Build และ Deploy ขึ้น Cloudflare Workers
```bash
npm run build
npx wrangler deploy
```
เมื่อสำเร็จ Wrangler จะแสดงลิงก์ `https://lorentzx-queue.<your-subdomain>.workers.dev` ซึ่งพร้อมใช้งานทันที!

---

## 🌐 3. วิธีผูกโดเมนของตัวเอง (Custom Domain)

1. เพิ่มโดเมนของคุณเข้าสู่ Cloudflare Dashboard ให้เรียบร้อย
2. ไปที่เมนู **Workers & Pages** → เลือกโปรเจกต์ **`lorentzx-queue`**
3. ไปที่แท็บ **Settings** → **Domains & Routes** → กดปุ่ม **Add** → เลือก **Custom Domain**
4. พิมพ์โดเมนหรือซับโดเมนที่ต้องการ (เช่น `queue.lorentzx.com`) แล้วกด **Add Custom Domain** (Cloudflare จะออก SSL Certificate ให้อัตโนมัติ)

---

## 💾 4. วิธีสำรองข้อมูลฐานข้อมูล D1 (Backup / Export)

คุณสามารถส่งออกข้อมูลทั้งหมดจาก Production D1 เป็นไฟล์ `.sql` เก็บไว้ในเครื่องได้ทุกเมื่อด้วยคำสั่ง:
```bash
npx wrangler d1 export lorentzx-queue-db --remote --output=./backup-lorentzx-queue.sql
```

---

## 🔄 5. วิธีอัปเดตเว็บในครั้งต่อไป

1. หากมีการแก้ไขโค้ดหน้าเว็บหรือ Worker:
   ```bash
   npm run build
   npx wrangler deploy
   ```
2. หากมีการเพิ่มไฟล์ Migration ใหม่ในโฟลเดอร์ `/migrations`:
   ```bash
   npx wrangler d1 migrations apply lorentzx-queue-db --remote
   npm run build
   npx wrangler deploy
   ```

---

## 🎨 6. วิธีเปลี่ยนรูปมาสคอต ข้อความ และปรับสีธีม

- **เปลี่ยนรูปมาสคอต / ชื่อร้าน / ข้อความประกาศ / ลิงก์ติดต่อ**: เข้าไปที่ `/admin` → แท็บ **ตั้งค่าเว็บ & มาสคอต** แล้วอัปโหลดรูปใหม่หรือแก้ไขข้อความได้เลยโดยไม่ต้องแก้โค้ด
- **เปลี่ยนสีสถานะงาน / เพิ่มประเภทงานใหม่**: เข้าไปที่ `/admin` → แท็บ **ประเภทงาน & สถานะ** สามารถเลือกสีพาสเทลจากพาเลตหรือเลือกสี HEX เองได้ทันที
- **เปลี่ยนสีพื้นหลังและสีทองหลักของธีม**: แก้ไขตัวแปร CSS (`--bg-night-deep`, `--bg-night-soft`, `--gold-primary`, `--gold-highlight`) ได้ที่ไฟล์ `src/index.css`
