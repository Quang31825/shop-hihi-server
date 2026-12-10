import { z } from "zod";

const MAX_INTEGER = 2_147_483_647;

export const productSchema = z.object({
  name: z
    .string({ error: "Tên sản phẩm phải là chuỗi" })
    .trim()
    .min(2, "Tên sản phẩm tối thiểu 2 ký tự")
    .max(200, "Tên sản phẩm tối đa 200 ký tự"),
  price: z.coerce
    .number({ error: "Giá phải là số" })
    .int("Giá phải là số nguyên")
    .min(0, "Giá không được âm")
    .max(MAX_INTEGER, "Giá vượt giới hạn"),
  stock: z.coerce
    .number({ error: "Tồn kho phải là số" })
    .int("Tồn kho phải là số nguyên")
    .min(0, "Tồn kho không được âm")
    .max(MAX_INTEGER, "Tồn kho vượt giới hạn")
    .default(0),
  categoryId: z.coerce
    .number({ error: "Chưa chọn danh mục" })
    .int("Danh mục phải là số nguyên")
    .positive("Chưa chọn danh mục")
    .max(MAX_INTEGER, "Danh mục không hợp lệ"),
  image: z.string().trim().max(500, "Ảnh tối đa 500 ký tự").default(""),
  description: z
    .string()
    .trim()
    .max(2000, "Mô tả tối đa 2000 ký tự")
    .default(""),
});

export const productQuerySchema = z.object({
  keyword: z.string().trim().optional(),
  categoryId: z.coerce
    .number({ error: "Danh mục phải là số" })
    .int("Danh mục phải là số nguyên")
    .positive("Danh mục không hợp lệ")
    .max(MAX_INTEGER, "Danh mục không hợp lệ")
    .optional(),
  sort: z
    .enum(["newest", "price_asc", "price_desc"], {
      error: "Cách sắp xếp không hợp lệ",
    })
    .default("newest"),
  page: z.coerce
    .number({ error: "Trang phải là số" })
    .int("Trang phải là số nguyên")
    .min(1, "Trang phải từ 1 trở lên")
    .default(1),
  limit: z.coerce
    .number({ error: "Số lượng mỗi trang phải là số" })
    .int("Số lượng mỗi trang phải là số nguyên")
    .min(1, "Số lượng mỗi trang tối thiểu là 1")
    .max(50, "Số lượng mỗi trang tối đa là 50")
    .default(12),
});

export const idParamSchema = z.object({
  id: z.coerce
    .number({ error: "id phải là số nguyên dương" })
    .int("id phải là số nguyên dương")
    .positive("id phải là số nguyên dương")
    .max(MAX_INTEGER, "id không hợp lệ"),
});
