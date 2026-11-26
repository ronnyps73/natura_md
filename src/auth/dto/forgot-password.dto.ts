import { IsEmail } from 'class-validator';
import { NormalizeEmail } from '../../common/transformers/normalize.transformer';

export class ForgotPasswordDto {
  @NormalizeEmail()
  @IsEmail()
  email: string;
}
