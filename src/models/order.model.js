import { getSupabaseClient } from "../lib/supabase.js";
import { HttpError } from "../utils/HttpError.js";

export async function create({
  customerName,
  phone,
  address,
  items,
  userId = null,
}) {
  const client = getSupabaseClient();
  const { data, error } = await client.rpc("create_shop_hihi_order", {
    p_customer_name: customerName,
    p_phone: phone,
    p_address: address,
    p_items: items,
    p_user_id: userId,
  });

  if (error) {
    if (error.code === "P0001" && error.message === "PRODUCT_NOT_FOUND") {
      throw new HttpError(400, `Sản phẩm #${error.details} không tồn tại`);
    }
    if (error.code === "P0001" && error.message === "INSUFFICIENT_STOCK") {
      const { name, stock } = JSON.parse(error.details);
      throw new HttpError(409, `"${name}" chỉ còn ${stock} sản phẩm`);
    }
    if (error.code === "P0001" && error.message === "TOTAL_OVERFLOW") {
      throw new HttpError(400, "Tổng tiền đơn hàng vượt giới hạn");
    }

    const apiError = new Error("Không thể tạo đơn hàng.");
    apiError.cause = error;
    throw apiError;
  }
  return data;
}

export async function findById(id) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("orders")
    .select(
      `id,user_id,customer_name,phone,address,total,status,created_at,
       order_items(product_id,quantity,unit_price,products(name))`,
    )
    .eq("id", id)
    .maybeSingle();

  if (error) {
    const apiError = new Error("Không thể tải đơn hàng.");
    apiError.cause = error;
    throw apiError;
  }
  if (!data) return undefined;

  return {
    id: data.id,
    userId: data.user_id,
    customerName: data.customer_name,
    phone: data.phone,
    address: data.address,
    total: data.total,
    status: data.status,
    createdAt: data.created_at,
    items: data.order_items.map((item) => ({
      productId: item.product_id,
      name: item.products.name,
      quantity: item.quantity,
      unitPrice: item.unit_price,
    })),
  };
}
