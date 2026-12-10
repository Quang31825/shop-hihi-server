import { getSupabaseClient } from "../lib/supabase.js";

const PRODUCT_SELECT =
  "id,name,price,image_url,description,stock,category_id,category:categories(name)";

function toApiProduct(row) {
  return {
    id: row.id,
    name: row.name,
    price: row.price,
    image: row.image_url,
    image_url: row.image_url,
    description: row.description,
    stock: row.stock,
    categoryId: row.categoryId ?? row.category_id,
    category: row.category?.name ?? row.category,
  };
}

function throwDatabaseError(error, message) {
  if (error.code === "23503") {
    const apiError = new Error(
      "Dữ liệu tham chiếu không tồn tại (ví dụ: sai categoryId)",
    );
    apiError.status = 400;
    apiError.cause = error;
    throw apiError;
  }

  const apiError = new Error(message);
  apiError.status = error.code === "23505" ? 409 : 500;
  apiError.cause = error;
  throw apiError;
}

export async function findAll(query) {
  const client = getSupabaseClient();
  const { data, error } = await client.rpc("get_shop_hihi_products", {
    p_keyword: query.keyword || null,
    p_category_id: query.categoryId || null,
    p_sort: query.sort,
    p_page: query.page,
    p_limit: query.limit,
  });

  if (error) throwDatabaseError(error, "Không thể tải danh sách sản phẩm.");
  return { ...data, items: data.items.map(toApiProduct) };
}

export async function findById(id) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("id", id)
    .maybeSingle();

  if (error) throwDatabaseError(error, "Không thể tải sản phẩm.");
  return data ? toApiProduct(data) : undefined;
}

export async function create(data) {
  const client = getSupabaseClient();
  const { data: product, error } = await client
    .from("products")
    .insert({
      name: data.name,
      price: data.price,
      image_url: data.image || null,
      description: data.description || null,
      stock: data.stock,
      category_id: data.categoryId,
    })
    .select(PRODUCT_SELECT)
    .single();

  if (error) throwDatabaseError(error, "Không thể thêm sản phẩm.");
  return toApiProduct(product);
}

export async function update(id, data) {
  const client = getSupabaseClient();
  const { data: product, error } = await client
    .from("products")
    .update({
      name: data.name,
      price: data.price,
      image_url: data.image || null,
      description: data.description || null,
      stock: data.stock,
      category_id: data.categoryId,
    })
    .eq("id", id)
    .select(PRODUCT_SELECT)
    .maybeSingle();

  if (error) throwDatabaseError(error, "Không thể cập nhật sản phẩm.");
  return product ? toApiProduct(product) : undefined;
}

export async function remove(id) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("products")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    if (error.code === "23503") {
      const apiError = new Error(
        "Không xóa được vì dữ liệu đang được sử dụng (ví dụ: đã có đơn hàng)",
      );
      apiError.status = 409;
      apiError.cause = error;
      throw apiError;
    }
    throwDatabaseError(error, "Không thể xóa sản phẩm.");
  }
  return Boolean(data);
}
