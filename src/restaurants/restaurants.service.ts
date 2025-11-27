import { Injectable, OnModuleInit, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like } from 'typeorm';
import { Store } from './entities/store.entity';
import { Product } from './entities/product.entity';

@Injectable()
export class RestaurantsService implements OnModuleInit {
  private readonly logger = new Logger(RestaurantsService.name);

  constructor(
    @InjectRepository(Store) private storeRepo: Repository<Store>,
    @InjectRepository(Product) private productRepo: Repository<Product>,
  ) {}

  // Executa ao iniciar o serviço
  async onModuleInit() {
    try {
      const count = await this.storeRepo.count();
      if (count === 0) {
        this.logger.log('Banco vazio detectado. Iniciando SEED de dados...');
        await this.seedDatabase();
      }
    } catch (error) {
      this.logger.error(`Erro ao conectar no banco para Seed: ${error.message}`);
    }
  }

  async findAll(category?: string, search?: string) {
    const where: any = {};
    if (category) where.category = category;
    if (search) where.name = Like(`%${search}%`);
    
    return this.storeRepo.find({ where });
  }

  async findOneWithMenu(id: string) {
    const store = await this.storeRepo.findOne({ where: { id }, relations: ['products'] });
    if (!store) return null;

    // Formata para o padrão "categorias" que o Front espera
    const categoriesMap = new Map();
    store.products.forEach(prod => {
      if (!categoriesMap.has(prod.category)) {
        categoriesMap.set(prod.category, { name: prod.category, items: [] });
      }
      categoriesMap.get(prod.category).items.push({
        id: prod.id,
        name: prod.name,
        description: prod.description,
        price: prod.price,
        storeId: store.id
      });
    });

    return {
      id: store.id,
      name: store.name,
      deliveryTime: store.deliveryTime,
      deliveryFee: store.deliveryFee,
      menu: Array.from(categoriesMap.values())
    };
  }

  async findAllCategories() {
    // Busca todas as categorias distintas cadastradas nas lojas
    const categories = await this.storeRepo
      .createQueryBuilder('store')
      .select('store.category')
      .distinct(true)
      .getRawMany();

    // Mapeia para o formato que o Front-end espera (baseado no data/categories.js do front)
    return categories.map((c, index) => {
      const catName = c.store_category; // O TypeORM retorna assim no getRawMany
      return {
        id: index + 1,
        title: catName.charAt(0).toUpperCase() + catName.slice(1), // Capitaliza (ex: 'refeicao' -> 'Refeicao')
        description: this.getDescriptionForCategory(catName),
        path: `/restaurantes/${catName}`, // Gera o link correto para a listagem
      };
    });
  }

  // Função auxiliar para dar descrições bonitas (já que não temos isso no banco)
  private getDescriptionForCategory(category: string): string {
    switch (category) {
      case 'refeicao': return 'Pratos feitos, lanches e mais';
      case 'farmacia': return 'Medicamentos e higiene';
      case 'petshop': return 'Tudo para seu pet';
      default: return 'Diversos produtos';
    }
  }

  private async seedDatabase() {
    // 1. Pizzaria
    const pizzaria = await this.storeRepo.save({
      id: 'pizzaria-bella',
      name: 'Pizzaria Bella',
      category: 'refeicao',
      cuisine: 'Italiana',
      deliveryTime: '30-45 min',
      deliveryFee: 5.00,
      rating: 4.8,
      image: 'https://placehold.co/400x200/png?text=Pizzaria+Bella'
    });
    await this.productRepo.save([
      { name: 'Margherita', description: 'Molho, mussarela e manjericão.', price: 45.00, category: 'Pizzas Salgadas', store: pizzaria },
      { name: 'Calabresa', description: 'Molho, mussarela e calabresa.', price: 48.00, category: 'Pizzas Salgadas', store: pizzaria },
      { name: 'Refrigerante 2L', description: 'Coca-cola', price: 12.00, category: 'Bebidas', store: pizzaria },
    ]);

    // 2. Farmácia
    const farmacia = await this.storeRepo.save({
      id: 'farmacia-saude-bem-estar',
      name: 'Farmácia Saúde & Bem-Estar',
      category: 'farmacia',
      deliveryTime: '15-30 min',
      deliveryFee: 3.50,
      rating: 4.5,
      image: 'https://placehold.co/400x200/png?text=Farmacia'
    });
    await this.productRepo.save([
      { name: 'Analgésico', description: '10 comprimidos', price: 15.50, category: 'Medicamentos', store: farmacia },
      { name: 'Sabonete Líquido', description: '250ml', price: 18.00, category: 'Higiene', store: farmacia },
    ]);

    // 3. Pet Shop
    const petshop = await this.storeRepo.save({
      id: 'pet-shop-amigo-fiel',
      name: 'Pet Shop Amigo Fiel',
      category: 'petshop',
      deliveryTime: '20-40 min',
      deliveryFee: 4.00,
      rating: 4.9,
      image: 'https://placehold.co/400x200/png?text=PetShop'
    });
    await this.productRepo.save([
      { name: 'Ração Cães 1kg', description: 'Sabor Carne', price: 35.00, category: 'Rações', store: petshop },
      { name: 'Bolinha Maciça', description: 'Brinquedo resistente', price: 15.00, category: 'Brinquedos', store: petshop },
    ]);

    const mercado = await this.storeRepo.save({
      id: 'mercado-express',
      name: 'Mercado Express',
      category: 'alimentacao', // O pulo do gato: a categoria que o front busca!
      deliveryTime: '45-60 min',
      deliveryFee: 7.90,
      rating: 4.2,
      image: 'https://placehold.co/400x200/png?text=Mercado'
    });
    await this.productRepo.save([
      { name: 'Arroz 5kg', description: 'Arroz branco tipo 1', price: 22.90, category: 'Mercearia', store: mercado },
      { name: 'Feijão 1kg', description: 'Feijão carioca', price: 8.50, category: 'Mercearia', store: mercado },
      { name: 'Leite Integral', description: 'Caixa 1L', price: 5.20, category: 'Laticínios', store: mercado },
    ]);

    this.logger.log('SEED concluído com sucesso!');
  }
}
