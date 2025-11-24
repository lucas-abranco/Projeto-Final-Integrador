// src/users/user.entity.ts
import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ unique: true, length: 14 })
  cpf: string;

  @Column({ nullable: true, length: 15 })
  phone: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string; // Será guardada como hash (criptografada)

  // Campo extra para identificar se é MOTORISTA ou CLIENTE
  // O seu AuthContext usa isso para redirecionar.
  @Column({ default: 'client' })
  role: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;
}
