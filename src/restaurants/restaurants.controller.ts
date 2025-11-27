// src/restaurants/restaurants.controller.ts
import { Controller, Get, Param, Query, NotFoundException } from '@nestjs/common';
import { RestaurantsService } from './restaurants.service';

@Controller('stores')
export class RestaurantsController {
  constructor(private readonly restaurantsService: RestaurantsService) {}

  @Get()
  findAll(@Query('category') category: string, @Query('q') search: string) {
    return this.restaurantsService.findAll(category, search);
  }

  // --- ROTA NOVA (Coloque ANTES do :id) ---
  @Get('categories')
  async getCategories() {
    return this.restaurantsService.findAllCategories();
  }
  // ---------------------------------------

  @Get(':id/menu')
  async findOne(@Param('id') id: string) {
    const store = await this.restaurantsService.findOneWithMenu(id);
    if (!store) throw new NotFoundException('Loja não encontrada');
    return store;
  }
}