import { getSupabaseClient } from "../lib/supabase.js";

const PRODUCT_SELECT =
  "id,name,price,image_url,description,stock,category:categories(name)";
const MAX_INTEGER = 2_147_483_647;
const PRODUCT_FIELDS = new Set([
  "name",
  "price",
  "category",
  "stock",
  "image_url",
  "description",
]);

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function normalizeText(value) {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d");
}

function toApiProduct(row) {
  return {
    id: row.id,
    name: row.name,
    price: row.price,
    image: row.image_url,
    image_url: row.image_url,
    description: row.description,
    stock: row.stock,
    category: row.category.name,
  };
}

function validateProductInput(body, { partial = false } = {}) {
  if (!isRecord(body)) {
    return { error: "Nội dung gửi lên phải là một object JSON." };
  }

  const keys = Object.keys(body);
  const unknownKey = keys.find((key) => !PRODUCT_FIELDS.has(key));
  if (unknownKey) {
    return { error: `Trường ${unknownKey} không được hỗ trợ.` };
  }

  if (!partial && (!("name" in body) || !("price" in body) || !("category" in body))) {
    return { error: "Cần có name, price và category." };
  }

  if (partial && keys.length === 0) {
    return { error: "Cần gửi ít nhất một trường để cập nhật." };
  }

  const value = {};

  if ("name" in body) {
    if (typeof body.name !== "string" || !body.name.trim()) {
      return { error: "name phải là chuỗi không được để trống." };
    }
    value.name = body.name.trim();
    if (value.name.length > 200) {
      return { error: "name không được dài quá 200 ký tự." };
    }
  }

  if ("price" in body) {
    if (
      !Number.isInteger(body.price) ||
      body.price < 0 ||
      body.price > MAX_INTEGER
    ) {
      return { error: "price phải là số nguyên không âm." };
    }
    value.price = body.price;
  }

  if ("category" in body) {
    if (typeof body.category !== "string" || !body.category.trim()) {
      return { error: "category phải là chuỗi không được để trống." };
    }
    value.category = body.category.trim();
    if (value.category.length > 100) {
      return { error: "category không được dài quá 100 ký tự." };
    }
  }

  if ("stock" in body) {
    if (
      !Number.isInteger(body.stock) ||
      body.stock < 0 ||
      body.stock > MAX_INTEGER
    ) {
      return { error: "stock phải là số nguyên không âm." };
    }
    value.stock = body.stock;
  }

  for (const field of ["image_url", "description"]) {
    if (field in body) {
      if (body[field] !== null && typeof body[field] !== "string") {
        return { error: `${field} phải là chuỗi hoặc null.` };
      }
      value[field] = typeof body[field] === "string" ? body[field].trim() || null : null;
      if (field === "image_url" && value[field]?.length > 500) {
        return { error: "image_url không được dài quá 500 ký tự." };
      }
    }
  }

  return { value };
}

function throwDatabaseError(error, message) {
  const status = error.code === "23503" ? 409 : 500;
  const apiError = new Error(message);
  apiError.status = status;
  apiError.cause = error;
  throw apiError;
}

async function findCategoryId(client, name) {
  const { data, error } = await client
    .from("categories")
    .select("id")
    .eq("name", name)
    .maybeSingle();

  if (error) {
    throwDatabaseError(error, "Không thể kiểm tra danh mục.");
  }

  return data?.id;
}

function parseId(value) {
  const id = Number(value);
  return Number.isInteger(id) && id > 0 && id <= MAX_INTEGER ? id : null;
}

export async function getAll(req, res) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("products")
    .select(PRODUCT_SELECT)
    .order("id");

  if (error) {
    throwDatabaseError(error, "Không thể tải danh sách sản phẩm.");
  }

  const rawKeyword = typeof req.query.keyword === "string" ? req.query.keyword : "";
  const keyword = normalizeText(rawKeyword.trim().toLowerCase());
  const category = typeof req.query.category === "string" ? req.query.category.trim() : "";
  const products = data
    .map(toApiProduct)
    .filter((product) => {
      const matchesKeyword =
        !keyword ||
        normalizeText(`${product.name} ${product.category}`.toLowerCase()).includes(keyword);
      const matchesCategory = !category || product.category === category;
      return matchesKeyword && matchesCategory;
    });

  res.json(products);
}

export async function getById(req, res) {
  const id = parseId(req.params.id);
  if (!id) {
    return res.status(400).json({ message: "id phải là số nguyên dương." });
  }

  const client = getSupabaseClient();
  const { data, error } = await client
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("id", id)
    .maybeSingle();

  if (error) {
    throwDatabaseError(error, "Không thể tải sản phẩm.");
  }

  if (!data) {
    return res.status(404).json({ message: "Không tìm thấy sản phẩm." });
  }

  res.json(toApiProduct(data));
}

export async function create(req, res) {
  const validation = validateProductInput(req.body);
  if (validation.error) {
    return res.status(400).json({ message: validation.error });
  }

  const client = getSupabaseClient();
  const categoryId = await findCategoryId(client, validation.value.category);
  if (!categoryId) {
    return res.status(400).json({ message: "Danh mục không tồn tại." });
  }

  const { data, error } = await client
    .from("products")
    .insert({
      name: validation.value.name,
      price: validation.value.price,
      stock: validation.value.stock ?? 0,
      image_url: validation.value.image_url ?? null,
      description: validation.value.description ?? null,
      category_id: categoryId,
    })
    .select(PRODUCT_SELECT)
    .single();

  if (error) {
    throwDatabaseError(error, "Không thể thêm sản phẩm.");
  }

  res.status(201).json(toApiProduct(data));
}

export async function update(req, res) {
  const id = parseId(req.params.id);
  if (!id) {
    return res.status(400).json({ message: "id phải là số nguyên dương." });
  }

  const validation = validateProductInput(req.body, { partial: true });
  if (validation.error) {
    return res.status(400).json({ message: validation.error });
  }

  const client = getSupabaseClient();
  const updateData = { ...validation.value };
  if ("category" in updateData) {
    const categoryId = await findCategoryId(client, updateData.category);
    if (!categoryId) {
      return res.status(400).json({ message: "Danh mục không tồn tại." });
    }
    updateData.category_id = categoryId;
    delete updateData.category;
  }

  const { data, error } = await client
    .from("products")
    .update(updateData)
    .eq("id", id)
    .select(PRODUCT_SELECT)
    .maybeSingle();

  if (error) {
    throwDatabaseError(error, "Không thể cập nhật sản phẩm.");
  }

  if (!data) {
    return res.status(404).json({ message: "Không tìm thấy sản phẩm." });
  }

  res.json(toApiProduct(data));
}

export async function updateStock(req, res) {
  const id = parseId(req.params.id);
  if (!id) {
    return res.status(400).json({ message: "id phải là số nguyên dương." });
  }

  if (
    !isRecord(req.body) ||
    Object.keys(req.body).length !== 1 ||
    !("stock" in req.body) ||
    !Number.isInteger(req.body.stock) ||
    req.body.stock < 0 ||
    req.body.stock > MAX_INTEGER
  ) {
    return res.status(400).json({ message: "Chỉ nhận { \"stock\": số nguyên không âm }." });
  }

  const client = getSupabaseClient();
  const { data, error } = await client
    .from("products")
    .update({ stock: req.body.stock })
    .eq("id", id)
    .select(PRODUCT_SELECT)
    .maybeSingle();

  if (error) {
    throwDatabaseError(error, "Không thể cập nhật tồn kho.");
  }

  if (!data) {
    return res.status(404).json({ message: "Không tìm thấy sản phẩm." });
  }

  res.json(toApiProduct(data));
}

export async function remove(req, res) {
  const id = parseId(req.params.id);
  if (!id) {
    return res.status(400).json({ message: "id phải là số nguyên dương." });
  }

  const client = getSupabaseClient();
  const { data, error } = await client
    .from("products")
    .delete()
    .eq("id", id)
    .select("id")
    .maybeSingle();

  if (error) {
    const message =
      error.code === "23503"
        ? "Không thể xóa sản phẩm đang được tham chiếu bởi đơn hàng."
        : "Không thể xóa sản phẩm.";
    throwDatabaseError(error, message);
  }

  if (!data) {
    return res.status(404).json({ message: "Không tìm thấy sản phẩm." });
  }

  res.status(204).end();
}

export async function getCategories(req, res) {
  const client = getSupabaseClient();
  const { data, error } = await client
    .from("categories")
    .select("name")
    .order("name");

  if (error) {
    throwDatabaseError(error, "Không thể tải danh mục.");
  }

  res.json(data.map((category) => category.name));
}
