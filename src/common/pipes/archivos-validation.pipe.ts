import {
  BadRequestException,
  Injectable,
  PayloadTooLargeException,
  PipeTransform,
} from '@nestjs/common';
import { extname } from 'path';

export const MAX_ARCHIVOS = 10;
export const MAX_TAMANO_BYTES = 5 * 1024 * 1024; // 5 MB
export const EXTENSIONES_PERMITIDAS = ['.jpg', '.jpeg', '.png'];
export const MIMETYPES_PERMITIDOS = ['image/jpeg', 'image/png'];

/** Firmas (magic numbers) para verificar el contenido real del archivo. */
const esJpeg = (b: Buffer) =>
  b.length > 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff;
const esPng = (b: Buffer) =>
  b.length > 8 &&
  b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));

@Injectable()
export class ArchivosValidationPipe
  implements PipeTransform<Express.Multer.File[], Express.Multer.File[]>
{
  transform(archivos: Express.Multer.File[]): Express.Multer.File[] {
    if (!archivos || archivos.length === 0) {
      throw new BadRequestException('Debe enviar al menos un archivo.');
    }

    if (archivos.length > MAX_ARCHIVOS) {
      throw new BadRequestException(
        `Máximo ${MAX_ARCHIVOS} archivos por solicitud.`,
      );
    }

    for (const archivo of archivos) {
      const extension = extname(archivo.originalname).toLowerCase();

      if (archivo.size > MAX_TAMANO_BYTES) {
        throw new PayloadTooLargeException(
          `"${archivo.originalname}" supera el máximo de 5 MB.`,
        );
      }

      if (
        !EXTENSIONES_PERMITIDAS.includes(extension) ||
        !MIMETYPES_PERMITIDOS.includes(archivo.mimetype)
      ) {
        throw new BadRequestException(
          `"${archivo.originalname}" no es válido. Solo se permiten: jpg, jpeg, png.`,
        );
      }

      // Requiere almacenamiento en memoria (buffer disponible)
      const contenidoValido =
        archivo.mimetype === 'image/png'
          ? esPng(archivo.buffer)
          : esJpeg(archivo.buffer);

      if (!contenidoValido) {
        throw new BadRequestException(
          `"${archivo.originalname}" no coincide con el formato de imagen declarado.`,
        );
      }
    }

    return archivos;
  }
}