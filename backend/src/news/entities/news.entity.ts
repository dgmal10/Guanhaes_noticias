import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Category } from './category.entity';
import { User } from '../../users/entities/user.entity';

@Entity('noticias')
export class News {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 255 })
  titulo: string;

  @Column({ type: 'text', nullable: true })
  subtitulo: string;

  @Column({ type: 'text', nullable: true })
  conteudo: string;

  @Column({ type: 'text', nullable: true })
  imagem_capa: string;

  @Column({ type: 'text', nullable: true })
  video_url: string;

  @Column({ type: 'text', nullable: true })
  audio_url: string;

  @Column({ unique: true, length: 300 })
  slug: string;

  @Column({ nullable: true })
  categoria_id: number;

  @ManyToOne(() => Category, (category) => category.noticias, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'categoria_id' })
  categoria: Category;

  @Column({ default: false })
  publicado: boolean;

  @Column({ nullable: true })
  autor_id: number;

  @ManyToOne(() => User, (user) => user.noticias, { onDelete: 'SET NULL' })
  @JoinColumn({ name: 'autor_id' })
  autor: User;

  @CreateDateColumn()
  created_at: Date;

  @UpdateDateColumn()
  updated_at: Date;
}
