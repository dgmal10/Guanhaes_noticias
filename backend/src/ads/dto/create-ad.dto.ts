import { IsString, IsNotEmpty, IsOptional, IsEnum, IsBoolean, IsDateString, IsNumber } from 'class-validator';

export class CreateAdDto {
  @IsString({ message: 'O nome da empresa deve ser um texto.' })
  @IsNotEmpty({ message: 'O nome da empresa é obrigatório.' })
  empresa: string;

  @IsString({ message: 'O banner deve ser uma URL ou caminho de arquivo.' })
  @IsNotEmpty({ message: 'O banner é obrigatório.' })
  banner: string;

  @IsString()
  @IsOptional()
  link?: string;

  @IsEnum(['topo', 'lateral', 'rodape', 'meio'], {
    message: 'A posição do banner deve ser: topo, lateral, rodape ou meio.',
  })
  @IsNotEmpty({ message: 'A posição do banner é obrigatória.' })
  posicao: 'topo' | 'lateral' | 'rodape' | 'meio';

  @IsBoolean()
  @IsOptional()
  ativo?: boolean;

  @IsDateString({}, { message: 'Data de início inválida.' })
  @IsOptional()
  data_inicio?: string;

  @IsDateString({}, { message: 'Data de término inválida.' })
  @IsOptional()
  data_fim?: string;

  @IsNumber({}, { message: 'O preço do anúncio deve ser um número decimal ou inteiro.' })
  @IsOptional()
  preco?: number;
}
