import { IsString, IsOptional, IsInt, IsBoolean } from 'class-validator';

export class UpdateNewsDto {
  @IsString()
  @IsOptional()
  titulo?: string;

  @IsString()
  @IsOptional()
  subtitulo?: string;

  @IsString()
  @IsOptional()
  conteudo?: string;

  @IsString()
  @IsOptional()
  imagem_capa?: string;

  @IsString()
  @IsOptional()
  video_url?: string;

  @IsString()
  @IsOptional()
  audio_url?: string;

  @IsInt()
  @IsOptional()
  categoria_id?: number;

  @IsBoolean()
  @IsOptional()
  publicado?: boolean;
}
