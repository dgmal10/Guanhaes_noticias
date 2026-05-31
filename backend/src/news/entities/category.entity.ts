import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, OneToMany } from 'typeorm';
import { News } from './news.entity';

@Entity('categorias')
export class Category {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true, length: 100 })
  nome: string;

  @CreateDateColumn()
  created_at: Date;

  @OneToMany(() => News, (news) => news.categoria)
  noticias: News[];
}
