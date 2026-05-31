import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity';
import * as argon2 from 'argon2';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  // Criação de usuário com hash Argon2id
  async create(data: Partial<User>): Promise<User> {
    if (!data.email) {
      throw new ConflictException('E-mail é obrigatório.');
    }
    const existing = await this.userRepository.findOne({ where: { email: data.email } });
    if (existing) {
      throw new ConflictException('E-mail já cadastrado.');
    }
    if (!data.senha) {
      throw new ConflictException('Senha é obrigatória para criação.');
    }

    const hashed = await argon2.hash(data.senha);
    const user = this.userRepository.create({
      ...data,
      senha: hashed,
    });
    
    const saved = await this.userRepository.save(user);
    // Remove a senha do objeto de retorno por segurança
    saved.senha = undefined;
    return saved;
  }

  // Lista todos os usuários
  async findAll(): Promise<User[]> {
    return this.userRepository.find({
      order: { created_at: 'DESC' },
      select: {
        id: true,
        nome: true,
        email: true,
        role: true,
        ativo: true,
        created_at: true,
        updated_at: true,
      },
    });
  }

  // Busca um usuário pelo ID
  async findOne(id: number): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id },
      select: {
        id: true,
        nome: true,
        email: true,
        role: true,
        ativo: true,
        created_at: true,
        updated_at: true,
      },
    });
    if (!user) {
      throw new NotFoundException('Usuário não encontrado.');
    }
    return user;
  }

  // Busca pelo e-mail (usado principalmente na autenticação para obter a senha)
  async findByEmail(email: string): Promise<User | null> {
    return this.userRepository.findOne({ where: { email } });
  }

  // Edita os dados do usuário
  async update(id: number, data: Partial<User>): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('Usuário não encontrado.');
    }

    if (data.email && data.email !== user.email) {
      const existing = await this.userRepository.findOne({ where: { email: data.email } });
      if (existing) {
        throw new ConflictException('E-mail já em uso.');
      }
    }

    if (data.senha) {
      data.senha = await argon2.hash(data.senha);
    }

    Object.assign(user, data);
    const updated = await this.userRepository.save(user);
    updated.senha = undefined;
    return updated;
  }

  // Desativação (soft delete/disable) ao invés de exclusão física
  async deactivate(id: number): Promise<User> {
    const user = await this.userRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('Usuário não encontrado.');
    }
    user.ativo = false;
    return this.userRepository.save(user);
  }
}
