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
} from '@nestjs/common';
import { CreateRecomendacionDto } from './dto/create-recomendacion.dto';
import { UpdateRecomendacionDto } from './dto/update-recomendacion.dto';
import { RecomendacionesService } from './recomendaciones.service';

@Controller('recomendaciones')
export class RecomendacionesController {
  constructor(
    private readonly recomendacionesService: RecomendacionesService,
  ) {}

  @Post()
  create(@Body() dto: CreateRecomendacionDto) {
    return this.recomendacionesService.create(dto);
  }

  @Get()
  findAll() {
    return this.recomendacionesService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.recomendacionesService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateRecomendacionDto,
  ) {
    return this.recomendacionesService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.recomendacionesService.remove(id);
  }
}
