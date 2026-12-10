-- Dữ liệu mẫu Shop Hihi; có thể chạy lại mà không tạo sản phẩm trùng lặp.

INSERT INTO public.categories (name)
VALUES ('Thời trang'), ('Điện tử'), ('Gia dụng'), ('Phụ kiện')
ON CONFLICT (name) DO NOTHING;

UPDATE public.products
SET name = 'Áo khoác gió',
    description = 'Áo khoác gió nhẹ, phù hợp mặc hằng ngày.'
WHERE name = 'Áo khoác hoodie'
  AND NOT EXISTS (
    SELECT 1 FROM public.products WHERE name = 'Áo khoác gió'
  );

WITH samples (name, price, image_url, description, stock, category_name) AS (
  VALUES
    ('Áo thun basic', 150000, '/products/ao-thun-photo.jpg',
      'Áo thun cotton 100%, form regular, thấm hút mồ hôi tốt.', 12, 'Thời trang'),
    ('Quần jean slim', 420000, '/products/quan-jean-photo.jpg',
      'Quần jean co giãn nhẹ, ống đứng ôm vừa.', 5, 'Thời trang'),
    ('Tai nghe Bluetooth', 690000, '/products/tai-nghe-photo.jpg',
      'Tai nghe không dây, pin 20 giờ, Bluetooth 5.3.', 0, 'Điện tử'),
    ('Bình giữ nhiệt 500ml', 185000, '/products/binh-giu-nhiet-photo.jpg',
      'Bình inox 2 lớp, giữ nóng 12 giờ, giữ lạnh 24 giờ.', 20, 'Gia dụng'),
    ('Balo laptop 15 inch', 550000, '/products/balo-photo.jpg',
      'Balo chống sốc cho laptop đến 15,6 inch, nhiều ngăn.', 8, 'Phụ kiện'),
    ('Chuột không dây', 245000, '/products/chuot-photo.jpg',
      'Chuột không dây 2.4 GHz, pin AA dùng khoảng 12 tháng.', 15, 'Điện tử'),
    ('Áo khoác gió', 399000, NULL,
      'Áo khoác gió nhẹ, phù hợp mặc hằng ngày.', 8, 'Thời trang'),
    ('Giày sneaker basic', 590000, NULL,
      'Giày sneaker đơn giản, đế êm và nhẹ.', 10, 'Thời trang'),
    ('Loa Bluetooth mini', 320000, NULL,
      'Loa Bluetooth nhỏ gọn, phù hợp mang theo.', 7, 'Điện tử'),
    ('Sạc dự phòng 10000mAh', 450000, NULL,
      'Pin sạc dự phòng dung lượng 10000mAh.', 9, 'Điện tử'),
    ('Đèn bàn LED', 230000, NULL,
      'Đèn bàn LED tiết kiệm điện, ánh sáng dịu.', 14, 'Gia dụng'),
    ('Ví da nam', 280000, NULL,
      'Ví da nhiều ngăn tiện dụng để đựng thẻ và tiền mặt.', 9, 'Phụ kiện')
)
INSERT INTO public.products (name, price, image_url, description, stock, category_id)
SELECT samples.name, samples.price, samples.image_url, samples.description,
       samples.stock, categories.id
FROM samples
JOIN public.categories ON categories.name = samples.category_name
WHERE NOT EXISTS (
  SELECT 1
  FROM public.products
  WHERE public.products.name = samples.name
);
