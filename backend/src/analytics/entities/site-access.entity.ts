import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('acessos_diarios')
export class SiteAccess {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'date', unique: true })
  data: string; // Formato YYYY-MM-DD

  @Column({ type: 'integer', default: 0 })
  acessos: number;
}
