import 'server-only';
import { getPool } from '@/lib/db';

export interface ProductInput {
  title: string; sku: string; price: number; salePrice: number | null; categoryId: number;
  extraCategoryIds: number[]; primarySubcategoryId?: number | null; stock: number; imageRef: string; imageRefs: string[]; brand: string; color: string;
  productType: string; description: string; isNew: boolean; isBestSeller: boolean;
}
export interface AdminProduct extends ProductInput { id: number; slug: string; isActive: boolean; extraCategoryIds: number[] }
export interface CategoryChoice { id: number; name: string; slug: string; parentId: number | null; parentName: string; isMain: boolean }
export interface ProductListFilters {
  search?: string;
  categoryId?: number;
  subcategoryId?: number;
  mainOnly?: boolean;
  productType?: string;
  status?: 'active' | 'hidden';
  stock?: 'in-stock' | 'out-of-stock';
}
export interface ProductListPage { products: AdminProduct[]; totalCount: number; page: number; pageSize: 15 }

export async function getCategoryChoices(): Promise<CategoryChoice[]> {
  const pool = await getPool();
  const result = await pool.request().query(`
    SELECT id, name, slug, CAST(NULL AS INT) AS parentId, CAST(N'' AS NVARCHAR(120)) AS parentName, CAST(1 AS BIT) AS isMain, sortOrder AS parentOrder, sortOrder AS childOrder
    FROM dbo.Categories WHERE parentId IS NULL AND isVisible=1
    UNION ALL
    SELECT child.id, child.name, child.slug, child.parentId, parent.name AS parentName, CAST(0 AS BIT) AS isMain, parent.sortOrder AS parentOrder, child.sortOrder AS childOrder
    FROM dbo.Categories child JOIN dbo.Categories parent ON parent.id=child.parentId
    WHERE child.isVisible=1 AND parent.isVisible=1
    ORDER BY parentOrder, childOrder
  `);
  return result.recordset as CategoryChoice[];
}

export async function getProductTypes(): Promise<string[]> {
  const pool = await getPool();
  const result = await pool.request().query(`
    SELECT DISTINCT productType FROM dbo.Products
    WHERE productType IS NOT NULL AND LTRIM(RTRIM(productType)) <> N''
    ORDER BY productType
  `);
  return result.recordset.map(row => String((row as { productType: string }).productType));
}

export async function getProductListPage(filters: ProductListFilters, requestedPage: number): Promise<ProductListPage> {
  const pool = await getPool();
  const pageSize = 15 as const;
  const page = Number.isSafeInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const conditions: string[] = [];
  const addParams = (request: ReturnType<typeof pool.request>) => {
    if (filters.search) request.input('search', `%${filters.search}%`);
    if (filters.categoryId) request.input('categoryId', filters.categoryId);
    if (filters.subcategoryId) request.input('subcategoryId', filters.subcategoryId);
    if (filters.productType) request.input('productType', filters.productType);
    if (filters.status) request.input('isActive', filters.status === 'active');
  };

  if (filters.search) conditions.push('(p.title LIKE @search OR p.sku LIKE @search)');
  if (filters.subcategoryId) conditions.push(`EXISTS (
    SELECT 1 FROM dbo.ProductCategories filterPc
    WHERE filterPc.productId = p.id AND filterPc.categoryId = @subcategoryId AND filterPc.isActive = 1
  )`);
  else if (filters.categoryId && filters.mainOnly) conditions.push(`p.categoryId = @categoryId AND NOT EXISTS (
    SELECT 1 FROM dbo.ProductCategories childPc
    JOIN dbo.Categories childCategory ON childCategory.id=childPc.categoryId
    WHERE childPc.productId=p.id AND childPc.isActive=1 AND childCategory.parentId=@categoryId
  )`);
  else if (filters.categoryId) conditions.push(`(p.categoryId = @categoryId OR EXISTS (
    SELECT 1 FROM dbo.ProductCategories filterPc
    WHERE filterPc.productId = p.id AND filterPc.categoryId = @categoryId AND filterPc.isActive = 1
  ))`);
  if (filters.productType) conditions.push('p.productType = @productType');
  if (filters.status) conditions.push('p.isActive = @isActive');
  if (filters.stock === 'in-stock') conditions.push('p.stock > 0');
  if (filters.stock === 'out-of-stock') conditions.push('p.stock = 0');
  const whereSql = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const countRequest = pool.request();
  addParams(countRequest);
  const countResult = await countRequest.query(`SELECT COUNT_BIG(1) AS totalCount FROM dbo.Products p ${whereSql}`);
  const totalCount = Number((countResult.recordset[0] as { totalCount: number | string }).totalCount);
  const totalPages = Math.max(1, Math.ceil(totalCount / pageSize));
  const safePage = Math.min(page, totalPages);
  const offset = (safePage - 1) * pageSize;

  const pageRequest = pool.request();
  addParams(pageRequest);
  const result = await pageRequest.input('offset', offset).input('pageSize', pageSize).query(`
    SELECT p.id,p.title,p.sku,p.slug,p.price,p.salePrice,p.categoryId,p.stock,p.imageRef,p.brand,p.color,
      p.productType,p.description,p.isNew,p.isBestSeller,p.isActive,
      STUFF((SELECT N'|' + pi.imagePath FROM dbo.ProductImages pi WHERE pi.productId=p.id ORDER BY pi.sortOrder,pi.imagePath FOR XML PATH(''),TYPE).value('.', 'NVARCHAR(MAX)'),1,1,'') AS galleryImageRefs,
      STUFF((
        SELECT ',' + CONVERT(NVARCHAR(12), pc.categoryId)
        FROM dbo.ProductCategories pc
        WHERE pc.productId = p.id AND pc.categoryId <> p.categoryId AND pc.isActive = 1
        ORDER BY pc.categoryId
        FOR XML PATH(''), TYPE
      ).value('.', 'NVARCHAR(MAX)'), 1, 1, '') AS extraIds
    FROM dbo.Products p
    ${whereSql}
    ORDER BY p.isActive DESC,p.title,p.id
    OFFSET @offset ROWS FETCH NEXT @pageSize ROWS ONLY
  `);

  return { products: result.recordset.map(mapAdminProduct), totalCount, page: safePage, pageSize };
}

function mapAdminProduct(row: unknown): AdminProduct {
  const record = row as Record<string, unknown>;
  return {
    ...record,
    id: Number(record.id), categoryId: Number(record.categoryId), price: Number(record.price),
    salePrice: record.salePrice === null ? null : Number(record.salePrice), stock: Number(record.stock),
    isNew: Boolean(record.isNew), isBestSeller: Boolean(record.isBestSeller), isActive: Boolean(record.isActive),
    imageRefs: [String(record.imageRef), ...(typeof record.galleryImageRefs === 'string' ? record.galleryImageRefs.split('|').filter(Boolean) : [])],
    extraCategoryIds: typeof record.extraIds === 'string' && record.extraIds.length > 0
      ? record.extraIds.split(',').map(Number).filter(Number.isFinite)
      : [],
  } as AdminProduct;
}

export async function listProducts(): Promise<AdminProduct[]> {
  const pool = await getPool();
  const result = await pool.request().query(`
    SELECT p.id,p.title,p.sku,p.slug,p.price,p.salePrice,p.categoryId,p.stock,p.imageRef,p.brand,p.color,
      p.productType,p.description,p.isNew,p.isBestSeller,p.isActive,
      STUFF((SELECT N'|' + pi.imagePath FROM dbo.ProductImages pi WHERE pi.productId=p.id ORDER BY pi.sortOrder,pi.imagePath FOR XML PATH(''),TYPE).value('.', 'NVARCHAR(MAX)'),1,1,'') AS galleryImageRefs,
      STUFF((
        SELECT ',' + CONVERT(NVARCHAR(12), pc.categoryId)
        FROM dbo.ProductCategories pc
        WHERE pc.productId = p.id AND pc.categoryId <> p.categoryId AND pc.isActive = 1
        ORDER BY pc.categoryId
        FOR XML PATH(''), TYPE
      ).value('.', 'NVARCHAR(MAX)'), 1, 1, '') AS extraIds
    FROM dbo.Products p
    ORDER BY p.isActive DESC,p.title
  `);
  return result.recordset.map(mapAdminProduct);
}

export async function getProduct(id: number): Promise<AdminProduct | null> {
  return (await listProducts()).find(product => product.id === id) ?? null;
}

function slugify(title: string): string {
  return title.normalize('NFKD').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 150);
}

function validate(input: ProductInput): string | null {
  if (!input.title.trim() || input.title.length > 220) return 'Title is required and must be at most 220 characters.';
  if (!/^[A-Za-z0-9][A-Za-z0-9._-]{1,59}$/.test(input.sku)) return 'SKU must be 2â€“60 letters, numbers, dots, underscores, or hyphens.';
  if (!Number.isFinite(input.price) || input.price <= 0 || input.price > 99_999_999) return 'Enter a valid price greater than zero.';
  if (input.salePrice !== null && (!Number.isFinite(input.salePrice) || input.salePrice < 0 || input.salePrice > input.price)) return 'Sale price must be between zero and the regular price.';
  if (!Number.isSafeInteger(input.stock) || input.stock < 0 || input.stock > 2_147_483_647) return 'Enter a valid stock quantity.';
  if (!Number.isSafeInteger(input.categoryId) || input.categoryId < 1) return 'Choose a main category.';
  if (input.primarySubcategoryId !== undefined && input.primarySubcategoryId !== null && (!Number.isSafeInteger(input.primarySubcategoryId) || input.primarySubcategoryId < 1)) return 'Choose a valid subcategory.';
  for (const value of [input.brand, input.color, input.productType]) if (!value.trim() || value.length > 80) return 'Brand, color, and product type are required and limited to 80 characters.';
  if ((!input.imageRef.startsWith('/images/') && !input.imageRef.startsWith('/media/')) || input.imageRef.includes('..') || input.imageRef.length > 260) return 'Choose a valid local image path.';
  if (!Array.isArray(input.imageRefs) || input.imageRefs.length < 1 || input.imageRefs.length > 8 || !input.imageRefs.every(path => typeof path === 'string' && (path.startsWith('/images/') || path.startsWith('/media/')) && !path.includes('..') && path.length <= 260) || new Set(input.imageRefs).size !== input.imageRefs.length || !input.imageRefs.includes(input.imageRef)) return 'Choose between 1 and 8 unique local product images, including the main image.';
  if (input.description.length > 10_000) return 'Description must be 10,000 characters or fewer.';
  return null;
}

async function saveProductImages(transaction: import('mssql').Transaction, productId: number, mainImageRef: string, imageRefs: string[]) {
  await transaction.request().input('productId', productId).query('DELETE FROM dbo.ProductImages WHERE productId=@productId');
  const galleryImages = imageRefs.filter(imageRef => imageRef !== mainImageRef);
  for (const [sortOrder, imagePath] of galleryImages.entries()) {
    await transaction.request().input('productId', productId).input('imagePath', imagePath).input('sortOrder', sortOrder).query(`
      INSERT INTO dbo.ProductImages(productId,imagePath,sortOrder) VALUES(@productId,@imagePath,@sortOrder)
    `);
  }
}

async function saveCategoryLinks(transaction: import('mssql').Transaction, productId: number, mainCategoryId: number, extraCategoryIds: number[], sameMainOnly = false) {
  const extras = [...new Set(extraCategoryIds)].filter(id => id !== mainCategoryId);
  const main = await transaction.request().input('categoryId', mainCategoryId).query('SELECT id FROM dbo.Categories WHERE id=@categoryId AND parentId IS NULL AND isVisible=1');
  if (!main.recordset.length) throw new Error('Choose an available top-level main category.');
  for (const categoryId of extras) {
    const request = transaction.request().input('categoryId', categoryId);
    if (sameMainOnly) request.input('mainCategoryId', mainCategoryId);
    const exists = await request.query(`SELECT id FROM dbo.Categories WHERE id=@categoryId AND ${sameMainOnly ? 'parentId=@mainCategoryId' : 'parentId IS NOT NULL'} AND isVisible=1`);
    if (!exists.recordset.length) throw new Error('Extra categories must be available subcategories.');
  }
  const ids = [mainCategoryId, ...extras];
  await transaction.request().input('productId', productId).query('UPDATE dbo.ProductCategories SET isActive = 0 WHERE productId = @productId');
  for (const categoryId of ids) {
    await transaction.request().input('productId', productId).input('categoryId', categoryId).query(`
      IF EXISTS (SELECT 1 FROM dbo.ProductCategories WHERE productId=@productId AND categoryId=@categoryId)
        UPDATE dbo.ProductCategories SET isActive=1 WHERE productId=@productId AND categoryId=@categoryId;
      ELSE INSERT INTO dbo.ProductCategories(productId,categoryId,isActive) VALUES(@productId,@categoryId,1);
    `);
  }
}

export async function createProduct(input: ProductInput): Promise<number> {
  const error = validate(input); if (error) throw new Error(error);
  const pool = await getPool(); const tx = pool.transaction(); await tx.begin();
  try {
    const slug = slugify(input.title) || `product-${Date.now()}`;
    const result = await tx.request()
      .input('title', input.title.trim()).input('sku', input.sku.toUpperCase()).input('slug', slug)
      .input('price', input.price).input('salePrice', input.salePrice).input('categoryId', input.categoryId)
      .input('stock', input.stock).input('imageRef', input.imageRef).input('brand', input.brand.trim())
      .input('color', input.color.trim()).input('productType', input.productType.trim())
      .input('description', input.description || null).input('isNew', input.isNew).input('isBestSeller', input.isBestSeller)
      .query(`INSERT INTO dbo.Products(categoryId,sku,slug,title,productType,brand,color,price,salePrice,stock,isNew,isBestSeller,imageRef,description,isActive)
        OUTPUT INSERTED.id VALUES(@categoryId,@sku,@slug,@title,@productType,@brand,@color,@price,@salePrice,@stock,@isNew,@isBestSeller,@imageRef,@description,1)`);
    const id = Number((result.recordset[0] as { id: number }).id);
      if (input.primarySubcategoryId !== undefined && input.primarySubcategoryId !== null) {
        const primarySubcategory = await tx.request().input('subcategoryId', input.primarySubcategoryId).input('mainCategoryId', input.categoryId)
          .query('SELECT id FROM dbo.Categories WHERE id=@subcategoryId AND parentId=@mainCategoryId AND isVisible=1');
        if (!primarySubcategory.recordset.length) throw new Error('Choose a subcategory under the selected category.');
      }
    const createCategories = input.primarySubcategoryId ? [...input.extraCategoryIds, input.primarySubcategoryId] : input.extraCategoryIds;
    await saveCategoryLinks(tx, id, input.categoryId, createCategories, true);
    await saveProductImages(tx, id, input.imageRef, input.imageRefs);
    await tx.commit(); return id;
  } catch (error) { await tx.rollback(); throw error; }
}

export async function updateProduct(id: number, input: ProductInput): Promise<void> {
  const error = validate(input); if (error) throw new Error(error);
  const pool = await getPool(); const tx = pool.transaction(); await tx.begin();
  try {
    const exists = await tx.request().input('id', id).query('SELECT id FROM dbo.Products WITH (UPDLOCK) WHERE id=@id');
    if (!exists.recordset.length) throw new Error('Product not found.');
    await tx.request().input('id', id).input('title', input.title.trim()).input('sku', input.sku.toUpperCase())
      .input('slug', slugify(input.title) || `product-${id}`).input('price', input.price).input('salePrice', input.salePrice)
      .input('categoryId', input.categoryId).input('stock', input.stock).input('imageRef', input.imageRef)
      .input('brand', input.brand.trim()).input('color', input.color.trim()).input('productType', input.productType.trim())
      .input('description', input.description || null).input('isNew', input.isNew).input('isBestSeller', input.isBestSeller)
      .query(`UPDATE dbo.Products SET title=@title,sku=@sku,slug=@slug,price=@price,salePrice=@salePrice,categoryId=@categoryId,
        stock=@stock,stockUpdatedAt=CASE WHEN stock<>@stock THEN SYSUTCDATETIME() ELSE stockUpdatedAt END,
        imageRef=@imageRef,brand=@brand,color=@color,productType=@productType,description=@description,
        isNew=@isNew,isBestSeller=@isBestSeller WHERE id=@id`);
    await saveCategoryLinks(tx, id, input.categoryId, input.extraCategoryIds);
    await saveProductImages(tx, id, input.imageRef, input.imageRefs);
    await tx.commit();
  } catch (error) { await tx.rollback(); throw error; }
}

export async function setProductActive(id: number, active: boolean): Promise<void> {
  const result = await (await getPool()).request().input('id', id).input('active', active).query('UPDATE dbo.Products SET isActive=@active WHERE id=@id');
  if (!result.rowsAffected[0]) throw new Error('Product not found.');
}
