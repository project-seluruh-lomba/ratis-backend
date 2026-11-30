import {
  Body, Controller, Delete, Get, Param, Patch, Post, Query, UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { UserRole } from '@prisma/client';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import type { AuthUser } from '../common/decorators/current-user.decorator';
import { OwnerService } from './owner.service';
import { ResubmitShopDto } from './dto/resubmit-shop.dto';

@ApiTags('Owner')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.OWNER)
@Controller('owner')
export class OwnerController {
  constructor(private service: OwnerService) {}

  @Get('me') me(@CurrentUser() user: AuthUser) { return this.service.me(user.id); }
  @Get('shop') getShop(@CurrentUser() user: AuthUser) { return this.service.getShop(user.id); }
  @Patch('shop') updateShop(@CurrentUser() user: AuthUser, @Body() dto: any) { return this.service.updateShop(user.id, dto); }
  @Post('shop/resubmit') resubmit(@CurrentUser() user: AuthUser, @Body() dto: ResubmitShopDto) { return this.service.resubmit(user.id, dto); }

  @Get('dashboard') dashboard(@CurrentUser() user: AuthUser, @Query('range') range?: '7d' | '30d') { return this.service.dashboard(user.id, range); }

  @Get('products') listProducts(@CurrentUser() user: AuthUser, @Query() query: any) { return this.service.listProducts(user.id, query); }
  @Get('products/:id') getProduct(@CurrentUser() user: AuthUser, @Param('id') id: string) { return this.service.getProduct(user.id, id); }
  @Post('products') createProduct(@CurrentUser() user: AuthUser, @Body() dto: any) { return this.service.createProduct(user.id, dto); }
  @Patch('products/:id') updateProduct(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: any) { return this.service.updateProduct(user.id, id, dto); }
  @Patch('products/:id/stock') adjustStock(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: any) { return this.service.adjustProductStock(user.id, id, dto); }
  @Delete('products/:id') deleteProduct(@CurrentUser() user: AuthUser, @Param('id') id: string) { return this.service.deleteProduct(user.id, id); }

  @Get('orders') listOrders(@CurrentUser() user: AuthUser, @Query() query: any) { return this.service.listOrders(user.id, query); }
  @Get('orders/:id') getOrder(@CurrentUser() user: AuthUser, @Param('id') id: string) { return this.service.getOrder(user.id, id); }
  @Post('orders/manual') createManualOrder(@CurrentUser() user: AuthUser, @Body() dto: any) { return this.service.createManualOrder(user.id, dto); }
  @Post('pos/orders') createPosOrder(@CurrentUser() user: AuthUser, @Body() dto: any) { return this.service.createManualOrder(user.id, { ...dto, source: 'pos' }); }
  @Patch('orders/:id/status') updateOrderStatus(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: any) { return this.service.updateOrderStatus(user.id, id, dto); }

  @Get('finance') listFinance(@CurrentUser() user: AuthUser, @Query() query: any) { return this.service.listFinance(user.id, query); }
  @Post('finance') createFinance(@CurrentUser() user: AuthUser, @Body() dto: any) { return this.service.createFinance(user.id, dto); }
  @Patch('finance/:id') updateFinance(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: any) { return this.service.updateFinance(user.id, id, dto); }
  @Delete('finance/:id') deleteFinance(@CurrentUser() user: AuthUser, @Param('id') id: string) { return this.service.deleteFinance(user.id, id); }

  @Get('staff') listStaff(@CurrentUser() user: AuthUser) { return this.service.listStaff(user.id); }
  @Get('staff/:id') getStaff(@CurrentUser() user: AuthUser, @Param('id') id: string) { return this.service.getStaff(user.id, id); }
  @Post('staff') createStaff(@CurrentUser() user: AuthUser, @Body() dto: any) { return this.service.createStaff(user.id, dto); }
  @Patch('staff/:id') updateStaff(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: any) { return this.service.updateStaff(user.id, id, dto); }
  @Patch('staff/:id/status') updateStaffStatus(@CurrentUser() user: AuthUser, @Param('id') id: string, @Body() dto: any) { return this.service.updateStaffStatus(user.id, id, dto); }
  @Post('staff/:id/reset-password') resetStaffPassword(@CurrentUser() user: AuthUser, @Param('id') id: string) { return this.service.resetStaffPassword(user.id, id); }

  @Get('reports') reports(@CurrentUser() user: AuthUser, @Query() query: any) { return this.service.reports(user.id, query); }
}