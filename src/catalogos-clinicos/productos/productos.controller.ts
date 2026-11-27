import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ProductosService } from './productos.service';
import { GetProductsDto } from './dto/get-products.dto';
import { UpdateProductoDto } from './dto/update-producto.dto';
import { Paginated, Product } from 'src/common/interfaces/product.interface';
import { CreateProductoDto } from './dto/create-producto.dto';
import { Producto as ProductoEntity } from './entities/producto.entity';
import { ProductsWoocommerceService } from './products-woocommerce.service';

@Controller('productos')
export class ProductosController {
  constructor(
    private readonly productosService: ProductosService,
    private readonly productsWoocommerceService: ProductsWoocommerceService
  ) {}

  @Post()
  create(@Body() dto: CreateProductoDto): Promise<ProductoEntity> {
    return this.productosService.create(dto);
  }

  @Get('/woocommerce')
  findAllFromWoocommerce(@Query() query: GetProductsDto): Promise<Paginated<Product>> {
    return this.productsWoocommerceService.findAll(query);
  }

  @Get()
  findAll(@Query() query: GetProductsDto): Promise<Paginated<ProductoEntity>> {
    return this.productosService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Promise<ProductoEntity> {
    return this.productosService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProductoDto,
  ): Promise<ProductoEntity> {
    return this.productosService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.productosService.remove(id);
  }
}
