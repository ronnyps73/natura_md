import type {
  Product,
  ProductImage,
  ProductImageRaw,
  ProductList,
  ProductRaw,
} from '../interfaces/product.interface';

const toNumber = (v: string | null | undefined): number | null => {
  if (v === '' || v == null) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

const mapImage = (image: ProductImageRaw): ProductImage => ({
  src: image.src,
  thumbnail: image.thumbnail,
  srcset: image.srcset,
  sizes: image.sizes,
  alt: image.alt || image.name,
});

export function toProduct(productRaw: ProductRaw): Product {
  const regular = toNumber(productRaw.regular_price) ?? 0;
  const sale = toNumber(productRaw.sale_price);
  const current = toNumber(productRaw.price) ?? regular;
  const onSale = sale !== null && sale < regular;

  return {
    id: productRaw.id,
    sku: productRaw.sku,
    name: productRaw.name,
    shortDescription: productRaw.short_description,
    slug: productRaw.slug,
    url: productRaw.permalink,
    inStock: productRaw.stock_status === 'instock',
    stockStatus: productRaw.stock_status,
    pricing: {
      current,
      regular,
      sale,
      onSale,
      discountPercent:
        onSale && regular > 0 ? Math.round(((regular - current) / regular) * 100) : 0,
    },
    images: productRaw.images ? productRaw.images.map(mapImage) : [],
  };
}

export const toProductList = (items: ProductRaw[]): ProductList => items.map(toProduct);