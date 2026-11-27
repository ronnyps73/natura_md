import { HttpService } from "@nestjs/axios";
import { HttpException, HttpStatus, Injectable, Logger } from "@nestjs/common";
import { GetProductsDto } from "./dto/get-products.dto";
import { Paginated, Product, ProductRaw } from "src/common/interfaces/product.interface";
import { firstValueFrom } from "rxjs";
import { toProduct, toProductList } from "src/common/mappers/product.mapper";
import { isAxiosError } from "axios";

const FIELDS = [
  'id',
  'name',
  'short_description',
  'slug',
  'permalink',
  'sku',
  'price',
  'regular_price',
  'sale_price',
  'stock_status',
  'images',
].join(',');

@Injectable()
export class ProductsWoocommerceService {
    private readonly logger = new Logger(ProductsWoocommerceService.name);

    constructor(private readonly http: HttpService) { }


    async findAll({ page = 1, perPage = 20, search }: GetProductsDto): Promise<Paginated<Product>> {
        try {
            const res = await firstValueFrom(
            this.http.get<ProductRaw[]>('/products', {
                params: { _fields: FIELDS, page, per_page: perPage, search },
            }),
            );

            return {
            items: toProductList(res.data),
            total: Number(res.headers['x-wp-total'] ?? res.data.length),
            totalPages: Number(res.headers['x-wp-totalpages'] ?? 1),
            page,
            };
        } catch (err) {
            throw this.toHttpException(err, 'No se pudieron cargar los productos');
        }
    }

    async findOne(id: number): Promise<Product> {
        try {
        const res = await firstValueFrom(
            this.http.get<ProductRaw>(`/products/${id}`, { params: { _fields: FIELDS } }),
        );
        return toProduct(res.data);
        } catch (err) {
        throw this.toHttpException(err, `No se pudo cargar el producto ${id}`);
        }
    }

    private toHttpException(err: unknown, fallback: string): HttpException {
        if (isAxiosError<{ message?: string }>(err)) {
        const status = err.response?.status ?? HttpStatus.BAD_GATEWAY;
        // Se registra el detalle, pero nunca se expone la config (contiene credenciales).
        this.logger.error(`${fallback}: ${err.message}`);
        return new HttpException(err.response?.data?.message ?? fallback, status);
        }
        this.logger.error(fallback, err instanceof Error ? err.stack : undefined);
        return new HttpException(fallback, HttpStatus.INTERNAL_SERVER_ERROR);
    } 
}