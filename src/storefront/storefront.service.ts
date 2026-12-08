import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  NotificationType,
  OrderStatus,
  Prisma,
  ShopStatus,
  StockMovementType,
} from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import {
  getPagination,
  parseDateEndWib,
  parseDateStartWib,
} from '../common/utils/helpers';
import { notifyLowStock, notifyShopUsers } from '../common/utils/notifications';
import { CancelOrderDto } from './dto/cancel-order.dto';
import { CreateOrderDto } from './dto/create-order.dto';
import { MyOrdersQueryDto } from './dto/my-orders-query.dto';

type CustomerOrderPayload = Prisma.OrderGetPayload<{
  include: { items: true };
}> & {
  shop?: {
    id: string;
    name: string;
    slug: string;
    phone: string | null;
    address: string | null;
  } | null;
  statusHistories?: Array<
    Prisma.OrderStatusHistoryGetPayload<Record<string, never>> & {
      changedBy?: { id: string; name: string } | null;
    }
  >;
};

@Injectable()
export class StorefrontService {
  constructor(private prisma: PrismaService) {}

  async listShops(query: { q?: string; page?: number; limit?: number }) {
    const { page, limit, skip, take } = getPagination(query.page, query.limit);
    const where: Prisma.ShopWhereInput = { status: ShopStatus.aktif };
    if (query.q?.trim()) {
      const q = query.q.trim();
      where.OR = [{ name: { contains: q } }, { description: { contains: q } }];
    }
    const [total, shops] = await this.prisma.$transaction([
      this.prisma.shop.count({ where }),
      this.prisma.shop.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          name: true,
          slug: true,
          description: true,
          photoUrl: true,
          _count: { select: { products: true } },
        },
      }),
    ]);
    return {
      data: shops.map((shop) => ({
        id: shop.id,
        name: shop.name,
        slug: shop.slug,
        description: shop.description,
        photoUrl: shop.photoUrl,
        productCount: shop._count.products,
      })),
      meta: { page, limit, total },
    };
  }

  async getShopBySlug(slug: string) {
    const shop = await this.prisma.shop.findFirst({
      where: { slug, status: ShopStatus.aktif },
      select: {
        id: true,
        name: true,
        slug: true,
        description: true,
        address: true,
        phone: true,
        photoUrl: true,
        products: {
          where: { isActive: true },
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            name: true,
            description: true,
            price: true,
            stock: true,
            stockUnit: true,
            minStock: true,
            category: { select: { id: true, name: true, slug: true } },
          },
        },
      },
    });
    if (!shop) throw new NotFoundException('Toko tidak ditemukan');
    return { data: shop };
  }

  async listCategories() {
    const categories = await this.prisma.category.findMany({
      where: { isActive: true },
      orderBy: { name: 'asc' },
      select: { id: true, name: true, slug: true },
    });
    return { data: categories };
  }

  async createOrder(customerId: string, dto: CreateOrderDto) {
    return this.prisma.$transaction(async (tx) => {
      const customer = await tx.user.findUnique({ where: { id: customerId } });
      if (!customer) throw new NotFoundException('Pelanggan tidak ditemukan');
      const shop = await tx.shop.findUnique({
        where: { slug: dto.shopSlug },
        select: {
          id: true,
          name: true,
          slug: true,
          phone: true,
          address: true,
          status: true,
          ownerId: true,
        },
      });
      if (!shop) throw new NotFoundException('Toko tidak ditemukan');
      if (shop.status !== ShopStatus.aktif)
        throw new ConflictException(
          'Toko sedang tidak aktif sehingga tidak menerima pesanan baru',
        );

      const qtyByProduct = new Map<string, number>();
      for (const item of dto.items)
        qtyByProduct.set(
          item.productId,
          (qtyByProduct.get(item.productId) ?? 0) + item.quantity,
        );
      const productIds = [...qtyByProduct.keys()];
      const products = await tx.product.findMany({
        where: { id: { in: productIds }, shopId: shop.id, isActive: true },
        select: {
          id: true,
          name: true,
          price: true,
          stock: true,
          minStock: true,
          stockUnit: true,
        },
      });
      if (products.length !== productIds.length)
        throw new BadRequestException(
          'Ada produk yang tidak valid atau sudah tidak dijual',
        );

      let total = 0;
      for (const product of products) {
        const qty = qtyByProduct.get(product.id) ?? 0;
        if (product.stock < qty)
          throw new ConflictException(`Stok ${product.name} tidak mencukupi`);
        total += product.price * qty;
      }
      if (total <= 0)
        throw new BadRequestException('Pesanan tidak berisi produk');

      const code = await this.nextOrderCode(tx);
      const fulfillment = dto.fulfillment ?? 'ambil';
      const address =
        fulfillment === 'antar' ? (dto.address?.trim() ?? null) : null;
      const note = dto.note?.trim() || null;
      const paymentMethod = dto.paymentMethod ?? 'Transfer Bank';
      const order = await tx.order.create({
        data: {
          code,
          shopId: shop.id,
          customerId,
          customerName: customer.name,
          customerPhone: customer.phone ?? null,
          fulfillment,
          address,
          note,
          paymentMethod,
          paymentStatus: 'belum',
          total,
          status: OrderStatus.pending,
          source: 'storefront',
          items: {
            create: products.map((product) => ({
              productId: product.id,
              productName: product.name,
              quantity: qtyByProduct.get(product.id) ?? 0,
              unitPrice: product.price,
            })),
          },
          statusHistories: {
            create: {
              fromStatus: null,
              toStatus: OrderStatus.pending,
              note: 'Pesanan dibuat pelanggan',
              changedById: customerId,
            },
          },
        },
        include: { items: true },
      });

      for (const product of products) {
        const qty = qtyByProduct.get(product.id) ?? 0;
        await tx.product.update({
          where: { id: product.id },
          data: { stock: { decrement: qty } },
        });
        await tx.stockMovement.create({
          data: {
            shopId: shop.id,
            productId: product.id,
            orderId: order.id,
            type: 'OUT',
            delta: -qty,
            stockBefore: product.stock,
            stockAfter: product.stock - qty,
            reason: `Pesanan ${code}`,
            actorId: customerId,
          },
        });
        await notifyLowStock(tx, {
          shopId: shop.id,
          productId: product.id,
          productName: product.name,
          stockBefore: product.stock,
          stockAfter: product.stock - qty,
          minStock: product.minStock,
          unit: product.stockUnit,
        });
      }

      await notifyShopUsers(tx, {
        shopId: shop.id,
        type: NotificationType.order_new,
        title: 'Pesanan baru masuk',
        message: `Pesanan ${code} dari ${customer.name} menunggu diproses.`,
        data: { orderId: order.id, orderCode: order.code, source: 'auto' },
        includeStaff: true,
      });

      const productById = new Map(products.map((item) => [item.id, item]));
      return {
        data: {
          id: order.id,
          code: order.code,
          shop: {
            id: shop.id,
            name: shop.name,
            slug: shop.slug,
            phone: shop.phone,
            address: shop.address,
          },
          fulfillment: order.fulfillment,
          address: order.address,
          note: order.note,
          paymentMethod: order.paymentMethod,
          paymentStatus: order.paymentStatus,
          customerName: order.customerName,
          customerPhone: order.customerPhone,
          total: order.total,
          status: order.status,
          createdAt: order.createdAt,
          items: order.items.map((item) => {
            const product = item.productId
              ? productById.get(item.productId)
              : undefined;
            return {
              id: item.id,
              productId: item.productId,
              name: item.productName,
              quantity: item.quantity,
              unitPrice: item.unitPrice,
              subtotal: item.quantity * item.unitPrice,
              stockUnit: product?.stockUnit ?? 'pcs',
            };
          }),
        },
      };
    });
  }

  async listMyOrders(customerId: string, query: MyOrdersQueryDto) {
    const { page, limit, skip, take } = getPagination(query.page, query.limit);
    const where: Prisma.OrderWhereInput = { customerId };
    if (query.status && query.status !== 'semua') where.status = query.status;
    if (query.q?.trim()) where.code = { contains: query.q.trim() };
    const from = parseDateStartWib(query.from);
    const to = parseDateEndWib(query.to);
    if (from || to) {
      where.createdAt = {
        ...(from ? { gte: from } : {}),
        ...(to ? { lte: to } : {}),
      };
    }

    const [total, orders] = await this.prisma.$transaction([
      this.prisma.order.count({ where }),
      this.prisma.order.findMany({
        where,
        skip,
        take,
        orderBy: { createdAt: 'desc' },
        include: {
          items: true,
          shop: {
            select: {
              id: true,
              name: true,
              slug: true,
              phone: true,
              address: true,
            },
          },
        },
      }),
    ]);
    return {
      data: orders.map((order) => this.mapCustomerOrder(order)),
      meta: { page, limit, total },
    };
  }

  async getMyOrder(customerId: string, orderId: string) {
    const order = await this.prisma.order.findFirst({
      where: { id: orderId, customerId },
      include: {
        items: true,
        shop: {
          select: {
            id: true,
            name: true,
            slug: true,
            phone: true,
            address: true,
          },
        },
        statusHistories: {
          orderBy: { createdAt: 'asc' },
          include: { changedBy: { select: { id: true, name: true } } },
        },
      },
    });
    if (!order) throw new NotFoundException('Pesanan tidak ditemukan');
    return { data: this.mapCustomerOrder(order, true) };
  }

  async cancelMyOrder(
    customerId: string,
    orderId: string,
    dto: CancelOrderDto,
  ) {
    const cancelReason = dto.cancelReason?.trim() || null;
    return this.prisma.$transaction(async (tx) => {
      const order = await tx.order.findFirst({
        where: { id: orderId, customerId },
        include: { items: true },
      });
      if (!order) throw new NotFoundException('Pesanan tidak ditemukan');
      if (order.status !== OrderStatus.pending) {
        throw new ConflictException(
          'Pesanan sudah diproses atau dibatalkan. Muat ulang detail pesanan.',
        );
      }

      const claimed = await tx.order.updateMany({
        where: { id: order.id, status: OrderStatus.pending },
        data: {
          status: OrderStatus.dibatalkan,
          cancelledAt: new Date(),
          cancelReason,
        },
      });
      if (claimed.count === 0) {
        throw new ConflictException(
          'Pesanan sudah diproses atau dibatalkan. Muat ulang detail pesanan.',
        );
      }

      for (const item of order.items) {
        if (!item.productId) continue;
        const product = await tx.product.findUnique({
          where: { id: item.productId },
          select: { id: true, stock: true },
        });
        if (!product) continue;
        await tx.product.update({
          where: { id: product.id },
          data: { stock: { increment: item.quantity } },
        });
        await tx.stockMovement.create({
          data: {
            shopId: order.shopId,
            productId: product.id,
            orderId: order.id,
            type: StockMovementType.IN,
            delta: item.quantity,
            stockBefore: product.stock,
            stockAfter: product.stock + item.quantity,
            reason: `Pembatalan ${order.code}`,
            note: cancelReason,
            actorId: customerId,
          },
        });
      }

      await tx.orderStatusHistory.create({
        data: {
          orderId: order.id,
          fromStatus: OrderStatus.pending,
          toStatus: OrderStatus.dibatalkan,
          note: cancelReason ?? 'Dibatalkan pelanggan',
          changedById: customerId,
        },
      });

      await notifyShopUsers(tx, {
        shopId: order.shopId,
        type: NotificationType.order_cancelled,
        title: 'Pesanan dibatalkan pelanggan',
        message: `Pesanan ${order.code} dibatalkan oleh ${order.customerName}.`,
        data: {
          orderId: order.id,
          orderCode: order.code,
          source: 'storefront',
        },
        includeStaff: true,
      });

      const updated = await tx.order.findUnique({
        where: { id: order.id },
        include: {
          items: true,
          shop: {
            select: {
              id: true,
              name: true,
              slug: true,
              phone: true,
              address: true,
            },
          },
        },
      });
      if (!updated) throw new NotFoundException('Pesanan tidak ditemukan');
      return { data: this.mapCustomerOrder(updated) };
    });
  }

  private mapCustomerOrder(order: CustomerOrderPayload, withHistory = false) {
    const items = order.items.map((item) => ({
      id: item.id,
      productId: item.productId,
      name: item.productName,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      subtotal: item.quantity * item.unitPrice,
      note: item.note || null,
    }));
    return {
      id: order.id,
      code: order.code,
      createdAt: order.createdAt,
      completedAt: order.completedAt ?? null,
      cancelledAt: order.cancelledAt ?? null,
      shop: order.shop ?? null,
      customerName: order.customerName,
      customerPhone: order.customerPhone || null,
      fulfillment: order.fulfillment,
      address: order.address || null,
      note: order.note || null,
      items,
      itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
      total: order.total,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      status: order.status,
      cancelReason: order.cancelReason || null,
      ...(withHistory
        ? {
            statusHistory: (order.statusHistories || []).map((history) => ({
              id: history.id,
              fromStatus: history.fromStatus,
              toStatus: history.toStatus,
              note: history.note,
              changedBy: history.changedBy ?? null,
              createdAt: history.createdAt,
            })),
          }
        : {}),
    };
  }

  private async nextOrderCode(tx: Prisma.TransactionClient): Promise<string> {
    const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    for (let i = 0; i < 20; i++) {
      const code = `RTS-${stamp}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
      const found = await tx.order.findUnique({ where: { code } });
      if (!found) return code;
    }
    throw new ConflictException('Gagal membuat kode pesanan, coba lagi');
  }
}
