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
import { CreateProtocoloDoctorDto } from './dto/create-protocolo-doctor.dto';
import { GetProtocolosDoctorsDto } from './dto/get-protocolos-doctors.dto';
import { UpdateProtocoloDoctorDto } from './dto/update-protocolo-doctor.dto';
import { ProtocolosDoctorsService } from './protocolos-doctors.service';

@Controller('protocolos-doctors')
export class ProtocolosDoctorsController {
  constructor(
    private readonly protocolosDoctorsService: ProtocolosDoctorsService,
  ) {}

  @Post()
  create(@Body() dto: CreateProtocoloDoctorDto) {
    return this.protocolosDoctorsService.create(dto);
  }

  @Get()
  findAll(@Query() query: GetProtocolosDoctorsDto) {
    return this.protocolosDoctorsService.findAll(query);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.protocolosDoctorsService.findOne(id);
  }

  @Patch(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProtocoloDoctorDto,
  ) {
    return this.protocolosDoctorsService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.protocolosDoctorsService.remove(id);
  }
}
