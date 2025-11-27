import { Entity, Column, PrimaryColumn, OneToMany } from 'typeorm';
import { Product } from './product.entity';

// Helper para converter decimal (string) em float (number)
class ColumnNumericTransformer {
  to(data: number): number {
    return data;
  }
  from(data: string): number {
    return parseFloat(data);
  }
}

@Entity('stores')
export class Store {
  @PrimaryColumn()
  id: string;

  @Column()
  name: string;

  @Column()
  category: string;

  @Column({ nullable: true })
  deliveryTime: string;

  // --- CORREÇÃO AQUI ---
  @Column({
    type: 'decimal',
    precision: 5,
    scale: 2,
    default: 0,
    transformer: new ColumnNumericTransformer(), // Converte String -> Number
  })
  deliveryFee: number;
  // ---------------------

  @Column({ nullable: true })
  cuisine: string;

  // --- E AQUI TAMBÉM ---
  @Column({
    type: 'decimal',
    precision: 2,
    scale: 1,
    nullable: true,
    transformer: new ColumnNumericTransformer(), // Converte String -> Number
  })
  rating: number;
  // --------------------

  @Column({ nullable: true })
  image: string;

  @OneToMany(() => Product, (product) => product.store)
  products: Product[];
}