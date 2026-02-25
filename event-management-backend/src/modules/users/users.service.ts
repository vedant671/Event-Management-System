import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../../database/entities/user.entity';
import { Role } from '../../database/entities/role.entity';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
    constructor(
        @InjectRepository(User)
        private readonly userRepository: Repository<User>,
        @InjectRepository(Role)
        private readonly roleRepository: Repository<Role>,
    ) { }

    async findAll(page = 1, limit = 10): Promise<{ users: User[]; total: number }> {
        const [users, total] = await this.userRepository.findAndCount({
            relations: ['roles'],
            skip: (page - 1) * limit,
            take: limit,
            order: { createdAt: 'DESC' },
        });
        return { users, total };
    }

    async findOne(id: string): Promise<User> {
        const user = await this.userRepository.findOne({
            where: { id },
            relations: ['roles'],
        });
        if (!user) {
            throw new NotFoundException('User not found');
        }
        return user;
    }

    async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
        const user = await this.findOne(id);
        Object.assign(user, updateUserDto);
        return this.userRepository.save(user);
    }

    async updateRole(id: string, roleName: string): Promise<User> {
        const user = await this.findOne(id);
        const role = await this.roleRepository.findOne({ where: { name: roleName } });
        if (!role) {
            throw new NotFoundException('Role not found');
        }
        user.roles = [role];
        return this.userRepository.save(user);
    }

    async deactivate(id: string): Promise<User> {
        const user = await this.findOne(id);
        user.isActive = false;
        return this.userRepository.save(user);
    }

    async activate(id: string): Promise<User> {
        const user = await this.findOne(id);
        user.isActive = true;
        return this.userRepository.save(user);
    }

    async getRoles(): Promise<Role[]> {
        return this.roleRepository.find();
    }
}
