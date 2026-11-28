import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { withDatabaseConflict } from '../../common/utils/with-database-conflict';
import { DiagnosticosService } from '../diagnosticos/diagnosticos.service';
import { CreateProductoDto } from './dto/create-producto.dto';
import { GetProductsDto } from './dto/get-products.dto';
import { UpdateProductoDto } from './dto/update-producto.dto';
import { Producto as ProductoEntity } from './entities/producto.entity';
import { Paginated } from 'src/common/interfaces/product.interface';
import { ProductsWoocommerceService } from './products-woocommerce.service';

@Injectable()
export class ProductosService {
  constructor(
    @InjectRepository(ProductoEntity)
    private readonly productoRepository: Repository<ProductoEntity>,
    private readonly diagnosticosService: DiagnosticosService,
    private readonly productsWoocommerceService: ProductsWoocommerceService,
  ) {}

  async create(dto: CreateProductoDto): Promise<ProductoEntity> {
    const { wooCommerceId, diagnosticoId } = dto;

    await this.assertNoDuplicate(wooCommerceId, diagnosticoId);

    const diagnostico = await this.diagnosticosService.findOne(diagnosticoId);
    const productoWooCommerce = await this.productsWoocommerceService.findOne(wooCommerceId);

    const productoCreated = this.productoRepository.create({
      wooCommerceId: productoWooCommerce.id,
      nombre: productoWooCommerce.name,
      descripcionCorta: productoWooCommerce.shortDescription,
      precio: productoWooCommerce.pricing.current,
      activo: productoWooCommerce.inStock,
      diagnostico,
    });

    return withDatabaseConflict(() => this.productoRepository.save(productoCreated));
  }

  async findOne(id: number): Promise<ProductoEntity> {
    const product = await this.productoRepository.findOne({
      where: { id },
      relations: { diagnostico: true },
    });
    if (!product) throw new NotFoundException(`Producto con ID: ${id} no encontrado`);
    return product;
  }

  async update(id: number, dto: UpdateProductoDto): Promise<ProductoEntity> {
    const producto = await this.findOne(id);
    const wooCommerceId = dto.wooCommerceId ?? producto.wooCommerceId;
    const diagnosticoId = dto.diagnosticoId ?? producto.diagnostico.id;
    await this.assertNoDuplicate(wooCommerceId, diagnosticoId, producto.id);

    if (dto.diagnosticoId !== undefined) {
      producto.diagnostico = await this.diagnosticosService.findOne(
        dto.diagnosticoId,
      );
    }

    if (
      dto.wooCommerceId !== undefined &&
      dto.wooCommerceId !== producto.wooCommerceId
    ) {
      const productoWooCommerce =
        await this.productsWoocommerceService.findOne(dto.wooCommerceId);
      producto.wooCommerceId = productoWooCommerce.id;
      producto.nombre = productoWooCommerce.name;
      producto.descripcionCorta = productoWooCommerce.shortDescription;
      producto.precio = productoWooCommerce.pricing.current;
      producto.activo = productoWooCommerce.inStock;
    }

    await withDatabaseConflict(() => this.productoRepository.save(producto));
    return this.findOne(id);
  }

  async remove(id: number): Promise<void> {
    const producto = await this.findOne(id);
    await withDatabaseConflict(() => this.productoRepository.remove(producto));
  }

  async findAll({
    page = 1,
    perPage = 20,
    search,
  }: GetProductsDto): Promise<Paginated<ProductoEntity>> {
    const query = this.productoRepository
      .createQueryBuilder('producto')
      .leftJoinAndSelect('producto.diagnostico', 'diagnostico');

    if (search?.trim()) {
      query.andWhere(
        '(producto.nombre LIKE :search OR producto.descripcionCorta LIKE :search)',
        { search: `%${search.trim()}%` },
      );
    }

    const [items, total] = await query
      .orderBy('producto.id', 'DESC')
      .skip((page - 1) * perPage)
      .take(perPage)
      .getManyAndCount();

    return {
      items,
      total,
      totalPages: Math.ceil(total / perPage) || 1,
      page,
    };
  }

  private async assertNoDuplicate(
    wooCommerceId: number,
    diagnosticoId: number,
    exceptId?: number,
  ): Promise<void> {
    const existente = await this.productoRepository.findOne({
      where: { wooCommerceId, diagnostico: { id: diagnosticoId } },
      select: { id: true },
    });
    if (existente && existente.id !== exceptId) {
      throw new BadRequestException(
        `Registro diagnóstico con ID: ${diagnosticoId} y producto con ID: ${wooCommerceId} ya existente`,
      );
    }
  }
}
