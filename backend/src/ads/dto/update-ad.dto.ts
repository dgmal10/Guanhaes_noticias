import { IsString, IsOptional, IsEnum, IsBoolean, IsDateString, IsNumber } from 'class-validator';

export class UpdateAdDto {
  @IsString()
  @IsOptional()
  empresa?: string;

  @IsString()
  @IsOptional()
  banner?: string;

  @IsString()
  @IsOptional()
  link?: string;

  @IsEnum(['topo', 'lateral', 'rodape', 'meio'])
  @IsOptional()
  posicao?: 'topo' | 'lateral' | 'rodape' | 'meio';

  @IsBoolean()
  @IsOptional()
  ativo?: boolean;

  @IsDateString()
  @IsOptional()
  data_inicio?: string;

  @IsDateString()
  @IsOptional()
  data_fim?: string;

  @IsNumber()
  @IsOptional()
  preco?: number;
}
