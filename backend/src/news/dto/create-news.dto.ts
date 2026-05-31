import { IsString, IsNotEmpty, IsOptional, IsInt, IsBoolean } from 'class-validator';

export class CreateNewsDto {
  @IsString({ message: 'O título deve ser um texto.' })
  @IsNotEmpty({ message: 'O título é obrigatório.' })
  titulo: string;

  @IsString({ message: 'O subtítulo deve ser um texto.' })
  @IsOptional()
  subtitulo?: string;

  @IsString({ message: 'O conteúdo deve ser um texto.' })
  @IsNotEmpty({ message: 'O conteúdo é obrigatório.' })
  conteudo: string;

  @IsString()
  @IsOptional()
  imagem_capa?: string;

  @IsString()
  @IsOptional()
  video_url?: string;

  @IsString()
  @IsOptional()
  audio_url?: string;

  @IsInt({ message: 'ID de categoria inválido.' })
  @IsNotEmpty({ message: 'A categoria é obrigatória.' })
  categoria_id: number;

  @IsBoolean()
  @IsOptional()
  publicado?: boolean;
}
