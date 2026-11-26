import { Controller, Get, Post, Body, Patch, Param, Delete, Query, ParseIntPipe } from '@nestjs/common';
import { ProductosService } from './productos.service';
import { GetProductsDto } from './dto/get-products.dto';
import { Paginated, Product } from 'src/common/interfaces/product.interface';

@Controller('productos')
export class ProductosController {
  constructor(private readonly productosService: ProductosService) {}

  @Get()
  findAll(@Query() query: GetProductsDto): Promise<Paginated<Product>> {
    return this.productosService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number): Promise<Product> {
    return this.productosService.findOne(id);
  }
}
