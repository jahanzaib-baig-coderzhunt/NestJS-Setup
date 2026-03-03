import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './entities/user.entity/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly repo: Repository<User>,
  ) {}

  private sanitize(user: User | User[] | null) {
    if (!user) return null;
    if (Array.isArray(user)) {
      return user.map(u => this.sanitize(u));
    }
    const { password, ...rest } = user as any;
    return rest;
  }

  async create(createUserDto: CreateUserDto) {
    const hashed = await bcrypt.hash(createUserDto.password, 10);
    // avoid casting to `any` here; letting TypeScript infer the parameter
    // type keeps the overload resolution on the single-entity variant and
    // therefore the return type will be `User` instead of `User | User[]`.
    const user = this.repo.create({
      ...createUserDto,
      password: hashed,
    });
    const raw = await this.repo.save(user);
    const saved: User = Array.isArray(raw) ? raw[0] : raw; // save can also return an array when given an array
    return this.sanitize(saved);
  }

  async findAll() {
    const users = await this.repo.find();
    return users.map(u => this.sanitize(u));
  }

  async findOne(id: number) {
    const user = await this.repo.findOneBy({ id });
    return this.sanitize(user);
  }

  async findByEmail(email: string) {
    return this.repo.findOneBy({ email });
  }

  async update(id: number, updateUserDto: UpdateUserDto) {
    const existing = await this.repo.findOneBy({ id });
    if (!existing) return null;
    if (updateUserDto.password) {
      updateUserDto.password = await bcrypt.hash(updateUserDto.password, 10);
    }
    Object.assign(existing, updateUserDto as any);
    const raw = await this.repo.save(existing as User);
    const saved: User = Array.isArray(raw) ? raw[0] : raw;
    return this.sanitize(saved);
  }

  async remove(id: number) {
    const user = await this.findOne(id);
    if (!user) return null;
    await this.repo.remove(user);
    return user;
  }
}
