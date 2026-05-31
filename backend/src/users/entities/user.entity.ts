import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, OneToMany } from 'typeorm';
import { News } from '../../news/entities/news.entity';

@Entity('usuarios')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100 })
  nome: string;

  @Column({ unique: true, length: 120 })
  email: string;

  @Column({ type: 'text' })
  senha?: string; // Hash Argon2id

  @Column({
    type: 'varchar',
    length: 20,
    default: 'redator',
  })
  role: 'admin' | 'editor' | 'redator';

  @Column({ default: true })
  ativo: boolean;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;

  @OneToMany(() => News, (news) => news.autor)
  noticias: News[];
}
