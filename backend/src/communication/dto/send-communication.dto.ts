import { Transform } from 'class-transformer';
import { trimRequired } from '../../validation/normalizers';
import {
  IsBoolean,
  IsNotEmpty,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class SendCommunicationDto {
  @Transform(trimRequired)
  @IsString()
  @IsNotEmpty()
  @MinLength(10)
  @MaxLength(4000)
  message: string;

  @IsBoolean()
  confirm: boolean;
}
