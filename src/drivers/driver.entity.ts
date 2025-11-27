import { Entity, Column, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';

@Entity('drivers')
export class Driver {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column({ unique: true, length: 14 })
  cpf: string;

  @Column()
  phone: string;

  @Column({ unique: true })
  email: string;

  @Column()
  password: string;

  @Column({ nullable: true })
  vehicleType: string;

  @Column({ nullable: true })
  licensePlate: string;

  @Column({ nullable: true })
  cnh: string;

  @CreateDateColumn()
  createdAt: Date;
}
