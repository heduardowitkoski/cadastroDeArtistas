import { Transform } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  MaxLength,
  MinLength,
  Validate,
} from 'class-validator';
import { DocumentoCpfCnpjConstraint, normalizeDocumento } from '../documento';
import {
  normalizeEmail,
  normalizePhone,
  trimOptional,
  trimRequired,
  trimStringArray,
} from '../../validation/normalizers';

export class CreateArtistaDto {
  @Transform(trimRequired)
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  nome: string;

  @Transform(trimOptional)
  @IsOptional()
  @IsString()
  @MaxLength(120)
  nome_artistico?: string | null;

  @Transform(({ value }) => normalizeDocumento(value))
  @IsOptional()
  @IsString()
  @Validate(DocumentoCpfCnpjConstraint)
  cpf_cnpj?: string | null;

  @Transform(normalizeEmail)
  @IsEmail()
  @MaxLength(254)
  email: string;

  @Transform(normalizePhone)
  @IsString()
  @Matches(/^\d{10,11}$/, { message: 'contato deve ter 10 ou 11 dígitos' })
  contato: string;

  @Transform(trimOptional)
  @IsOptional()
  @IsString()
  @MaxLength(120)
  cidade?: string | null;

  @Transform(trimRequired)
  @IsString()
  @IsNotEmpty()
  @MaxLength(500)
  area_atuacao: string;

  @Transform(trimRequired)
  @IsString()
  @MinLength(20)
  @MaxLength(2000)
  bio: string;

  @Transform(trimStringArray)
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(20)
  @ArrayUnique()
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  @MaxLength(60, { each: true })
  tags?: string[];

  @Transform(trimStringArray)
  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @ArrayUnique()
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  @MaxLength(60, { each: true })
  disponibilidade?: string[];

  @Transform(trimOptional)
  @IsOptional()
  @IsString()
  @MaxLength(5_000_000)
  foto_url?: string | null;

  @Transform(trimOptional)
  @IsOptional()
  @IsString()
  @Matches(
    /^(@?[a-z\d._]{1,30}|https?:\/\/(www\.)?instagram\.com\/[a-z\d._]+\/?)$/i,
  )
  instagram?: string | null;

  @Transform(trimOptional)
  @IsOptional()
  @IsUrl({ require_protocol: true, protocols: ['http', 'https'] })
  @MaxLength(2048)
  site?: string | null;

  @IsString()
  @MinLength(6)
  @MaxLength(128)
  senha: string;

  @IsOptional()
  @IsBoolean()
  receber_comunicados_email?: boolean;
}
