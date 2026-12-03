-- HanaDollars Stock Analyzer – giảm thiểu dữ liệu cá nhân thu thập
-- Chạy file này trong Supabase SQL Editor NẾU bảng public.customers đã được tạo trước đó
-- bằng phiên bản cũ của supabase/schema.sql (có các cột dob, address, city, has_account,
-- account_duration, broker). File này xóa các cột đó để chỉ còn giữ lại dữ liệu tối thiểu
-- cần cho việc tạo tài khoản và gửi mã kích hoạt.
--
-- An toàn để chạy nhiều lần (dùng "if exists"). Không cần chạy file này nếu bạn mới tạo
-- bảng lần đầu bằng phiên bản schema.sql hiện tại.

alter table public.customers
  drop column if exists dob,
  drop column if exists address,
  drop column if exists city,
  drop column if exists has_account,
  drop column if exists account_duration,
  drop column if exists broker;

-- Số điện thoại từ nay không bắt buộc khi đăng ký.
alter table public.customers alter column phone drop not null;
