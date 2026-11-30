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
import { CreateTratamientoDto } from './dto/create-tratamiento.dto';
import { GetTratamientosDto } from './dto/get-tratamientos.dto';
import { UpdateTratamientoDto } from './dto/update-tratamiento.dto';
import { TratamientosService } from './tratamientos.service';
import { CreateTratamientoProductoDto } from './dto/create-tratamiento-producto.dto';

@Controller('tratamientos')
export class TratamientosController {
  constructor(private readonly tratamientosService: TratamientosService) {}

  @Post()
  create(@Body() dto: CreateTratamientoDto) {
    return this.tratamientosService.create(dto);
  }

  @Post(":tratamientoId/productos")
  createProductToTratamiento(@Param('tratamientoId', ParseIntPipe) tratamientoId: number, @Body() dto: CreateTratamientoProductoDto) {
    return this.tratamientosService.createProductToTratamiento(tratamientoId, dto);
  }

  @Get()
  findAll(@Query() query: GetTratamientosDto) {
    return this.tratamientosService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.tratamientosService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateTratamientoDto,
  ) {
    return this.tratamientosService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.tratamientosService.remove(id);
  }
}
