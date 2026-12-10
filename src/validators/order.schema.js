import { z } from "zod";

const MAX_INTEGER = 2_147_483_647;

export const orderSchema = z.object({
  customerName: z
    .string({ error: "Họ tên phải là chuỗi" })
    .trim()
    .min(2, "Họ tên tối thiểu 2 ký tự")
    .max(100, "Họ tên tối đa 100 ký tự"),
  phone: z
    .string({ error: "Số điện thoại phải là chuỗi" })
    .trim()
    .regex(/^0\d{9}$/, "Số điện thoại gồm 10 số, bắt đầu bằng 0"),
  address: z
    .string({ error: "Địa chỉ phải là chuỗi" })
    .trim()
    .min(5, "Địa chỉ quá ngắn")
    .max(255, "Địa chỉ tối đa 255 ký tự"),
  items: z
    .array(
      z.object({
        productId: z.coerce
          .number({ error: "productId phải là số" })
          .int("productId phải là số nguyên")
          .positive("productId phải là số nguyên dương")
          .max(MAX_INTEGER, "productId không hợp lệ"),
        quantity: z.coerce
          .number({ error: "Số lượng phải là số" })
          .int("Số lượng phải là số nguyên")
          .min(1, "Số lượng tối thiểu là 1")
          .max(99, "Số lượng tối đa là 99"),
      }),
    )
    .min(1, "Giỏ hàng đang trống"),
});
