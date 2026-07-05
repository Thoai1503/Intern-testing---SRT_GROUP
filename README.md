## Todo List Intern SRT - Hướng dẫn chạy local chi tiết

Tài liệu này hướng dẫn đầy đủ để bất kỳ ai clone repository về có thể chạy được trên máy local.

## 1. Tổng quan hệ thống

Dự án gồm 2 phần:

- Frontend: React + TypeScript + Vite (thư mục `front-end`)
- Backend: Spring Boot + Spring Data JPA (thư mục `todo-backend`)
- Database: MySQL (schema tạo sẵn trong file `schema.sql`)

Luồng chạy local:

1. Chạy MySQL local và tạo DB `todo`
2. Chạy backend trên cổng `8013`
3. Chạy frontend trên cổng `5173`
4. Frontend gọi API đến backend thông qua `VITE_API_URL`

## 2. Yêu cầu môi trường

Cần cài đặt:

- Git
- Node.js 22+ (khuyến nghị dùng bản LTS)
- npm 10+
- Java 21
- Maven Wrapper (đã có sẵn trong project, không cần cài Maven global)
- MySQL 8+

Kiểm tra nhanh version:

```bash
git --version
node -v
npm -v
java -version
```

## 3. Clone source code

```bash
git clone https://github.com/Thoai1503/Intern-testing---SRT_GROUP.git
cd Intern-testing---SRT_GROUP
```

## 4. Cấu hình và khởi tạo Database

### Bước 4.1: Tạo database

Đăng nhập MySQL và chạy:

```sql
CREATE DATABASE IF NOT EXISTS todo
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;
```

### Bước 4.2: Import schema

Từ thư mục gốc project, chạy:

Windows (PowerShell/CMD):

```bash
mysql -u root -p todo < schema.sql
```

macOS/Linux:

```bash
mysql -u root -p todo < schema.sql
```

> Nếu tên user/password MySQL của quý anh chị khác, thay lại cho phù hợp.

## 5. Cấu hình Backend (Spring Boot)

Backend đọc cấu hình theo profile. File đang dùng:

- `todo-backend/src/main/resources/application.properties`
- `todo-backend/src/main/resources/application-local.properties`

Để chạy local ổn định, quý anh chị nên sửa lại `application-local.properties` theo máy của mình (tránh dùng thông tin server từ xa).

Nội dung gợi ý:

```properties
spring.application.name=todo-backend

spring.datasource.url=jdbc:mysql://localhost:3306/todo?zeroDateTimeBehavior=CONVERT_TO_NULL
spring.datasource.username=root
spring.datasource.password=your_local_password
spring.datasource.driver-class-name=com.mysql.cj.jdbc.Driver

spring.jpa.hibernate.ddl-auto=update
spring.jpa.open-in-view=false
spring.jpa.show-sql=true

spring.sql.init.mode=never

server.port=8013
```

Lưu ý quan trọng:

- Đặt `server.port=8013` để khớp với cấu hình frontend mặc định trong tài liệu này.
- Không commit mật khẩu thật lên repository.

### Chạy backend

Di chuyển vào thư mục backend:

```bash
cd todo-backend
```

Windows:

```bash
.\mvnw.cmd spring-boot:run
```

macOS/Linux:

```bash
./mvnw spring-boot:run
```

Khi chạy thành công, backend sẽ lắng nghe tại:

- `http://localhost:8013`

Test nhanh API:

```bash
curl "http://localhost:8013/api/todos?page=0&size=10"
```

## 6. Cấu hình Frontend (React + Vite)

Di chuyển vào thư mục frontend:

```bash
cd front-end
```

### Bước 6.1: Tạo file biến môi trường

Tạo file `front-end/.env` với nội dung:

```env
VITE_API_URL=http://localhost:8013
```

Lưu ý:

- Frontend đang sử dụng biến `VITE_API_URL` trong file `src/api/http.ts`.
- File `.example.env` hiện tại đang để key `API_URL`, key này không được Vite đọc cho client code.

### Bước 6.2: Cài dependencies

Windows (khuyến nghị):

```bash
npm.cmd install
```

macOS/Linux:

```bash
npm install
```

### Bước 6.3: Chạy frontend

Windows:

```bash
npm.cmd run dev
```

macOS/Linux:

```bash
npm run dev
```

Mở trình duyệt:

- `http://localhost:5173`

## 7. Trình tự chạy để tránh lỗi kết nối

Mỗi lần chạy local, nên theo thứ tự sau:

1. Bật MySQL
2. Chạy backend (`todo-backend`)
3. Chạy frontend (`front-end`)
4. Mở `http://localhost:5173` và kiểm tra danh sách todo

## 8. Lệnh build/test nhanh

### Backend

```bash
cd todo-backend
./mvnw test
./mvnw clean package
```

Windows có thể dùng:

```bash
.\mvnw.cmd test
.\mvnw.cmd clean package
```

### Frontend

```bash
cd front-end
npm run build
npm run preview
```

Windows có thể dùng:

```bash
npm.cmd run build
npm.cmd run preview
```

## 9. Lỗi thường gặp và cách xử lý

### 9.1 Frontend không gọi được API

Dấu hiệu: màn hình không có dữ liệu, console báo lỗi CORS hoặc Network Error.

Cách xử lý:

1. Kiểm tra backend đã chạy chưa: `http://localhost:8013/api/todos`
2. Kiểm tra file `front-end/.env` có đúng `VITE_API_URL=http://localhost:8013`
3. Sau khi sửa `.env`, tắt và chạy lại Vite dev server

### 9.2 Lỗi CORS

Backend đã cho phép `http://localhost:5173` trong `CorsConfig`.

Nếu quý anh chị đổi cổng frontend hoặc domain khác, thêm origin vào:

- `todo-backend/src/main/java/com/thoai/testing/config/CorsConfig.java`

Sau đó restart backend.

### 9.3 Lỗi kết nối MySQL

Dấu hiệu: backend fail lúc startup, báo không kết nối được DB.

Cách xử lý:

1. Kiểm tra MySQL đã mở
2. Kiểm tra username/password trong `application-local.properties`
3. Kiểm tra DB `todo` đã được tạo và import `schema.sql`

### 9.4 PowerShell chặn npm script trên Windows

Nếu gặp lỗi execution policy khi chạy npm script, dùng `npm.cmd` thay vì `npm`.

## 10. Ghi chú về Docker (tùy chọn)

Project đã có Dockerfile riêng cho frontend và backend, nhưng chưa có docker-compose.

Nếu cần, quý anh chị có thể build/chạy thủ công từng service. Khi build frontend bằng Docker, nhớ truyền build-arg `VITE_API_URL`.

## 11. Checklist nhanh cho người mới clone

1. Clone repo
2. Tạo DB `todo`
3. Import `schema.sql`
4. Sửa `todo-backend/src/main/resources/application-local.properties` theo máy local
5. Tạo `front-end/.env` với `VITE_API_URL=http://localhost:8013`
6. Chạy backend
7. Chạy frontend
8. Mở `http://localhost:5173`

Quý anh chị có thể copy tài liệu này cho thành viên mới trong team để onboarding local nhanh hơn.
