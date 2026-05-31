import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn } from 'typeorm';

@Entity('publicidade')
export class Ad {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 120 })
  empresa: string;

  @Column({ type: 'text' })
  banner: string; // Caminho do upload ou URL absoluta

  @Column({ type: 'text', nullable: true })
  link: string; // URL de redirecionamento ao clicar

  @Column({
    type: 'varchar',
    length: 30,
    default: 'topo',
  })
  posicao: 'topo' | 'lateral' | 'rodape' | 'meio';

  @Column({ default: true })
  ativo: boolean;

  @Column({ type: 'datetime', nullable: true })
  data_inicio: Date | null;

  @Column({ type: 'datetime', nullable: true })
  data_fim: Date | null;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0 })
  preco: number;

  @Column({ type: 'integer', default: 0 })
  views: number;

  @Column({ type: 'integer', default: 0 })
  clicks: number;

  @CreateDateColumn()
  created_at: Date;
}
