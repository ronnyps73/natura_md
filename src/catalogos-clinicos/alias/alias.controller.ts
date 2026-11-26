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
} from '@nestjs/common';
import { ParseBigintIdPipe } from '../../common/pipes/parse-bigint-id.pipe';
import { AliasService } from './alias.service';
import { CreateAliasDto } from './dto/create-alias.dto';
import { UpdateAliasDto } from './dto/update-alias.dto';

@Controller('alias')
export class AliasController {
  constructor(private readonly aliasService: AliasService) {}

  @Post()
  create(@Body() createAliasDto: CreateAliasDto) {
    return this.aliasService.create(createAliasDto);
  }

  @Get()
  findAll() {
    return this.aliasService.findAll();
  }

  @Get(':id')
  findOne(@Param('id', ParseBigintIdPipe) id: string) {
    return this.aliasService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseBigintIdPipe) id: string,
    @Body() updateAliasDto: UpdateAliasDto,
  ) {
    return this.aliasService.update(id, updateAliasDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseBigintIdPipe) id: string) {
    return this.aliasService.remove(id);
  }
}
