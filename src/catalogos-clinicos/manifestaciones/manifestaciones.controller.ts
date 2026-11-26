import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { ParseBigintIdPipe } from '../../common/pipes/parse-bigint-id.pipe';
import { CreateManifestacionDto } from './dto/create-manifestacion.dto';
import { QueryManifestacionesDto } from './dto/query-manifestaciones.dto';
import { UpdateManifestacionDto } from './dto/update-manifestacion.dto';
import { ManifestacionesService } from './manifestaciones.service';
import { Public } from 'src/common/decorators/public.decorator';

@Controller('manifestaciones')
export class ManifestacionesController {
  constructor(private readonly manifestacionesService: ManifestacionesService) {}

  @Post()
  create(@Body() dto: CreateManifestacionDto) {
    return this.manifestacionesService.create(dto);
  }

  @Public()
  @Get()
  findAll(@Query() query: QueryManifestacionesDto) {
    return this.manifestacionesService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseBigintIdPipe) id: string) {
    return this.manifestacionesService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseBigintIdPipe) id: string,
    @Body() dto: UpdateManifestacionDto,
  ) {
    return this.manifestacionesService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseBigintIdPipe) id: string) {
    return this.manifestacionesService.remove(id);
  }
}
