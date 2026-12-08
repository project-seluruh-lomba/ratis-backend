import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma, ShopStatus } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

const EPOCH = new Date(0);

const SHOP_SELECT = {
  id: true,
  name: true,
  slug: true,
  photoUrl: true,
  address: true,
  status: true,
} satisfies Prisma.ShopSelect;

const CUSTOMER_SELECT = {
  id: true,
  name: true,
  email: true,
  phone: true,
} satisfies Prisma.UserSelect;

const LAST_MESSAGE_SELECT = {
  id: true,
  body: true,
  senderId: true,
  createdAt: true,
} satisfies Prisma.ChatMessageSelect;

type CustomerConversation = Prisma.ConversationGetPayload<{
  include: {
    shop: { select: typeof SHOP_SELECT };
    messages: { select: typeof LAST_MESSAGE_SELECT };
  };
}>;

type OwnerConversation = Prisma.ConversationGetPayload<{
  include: {
    customer: { select: typeof CUSTOMER_SELECT };
    messages: { select: typeof LAST_MESSAGE_SELECT };
  };
}>;

@Injectable()
export class ChatService {
  constructor(private prisma: PrismaService) {}

  private async getOwnedShop(ownerId: string) {
    const shop = await this.prisma.shop.findUnique({
      where: { ownerId },
      select: SHOP_SELECT,
    });
    if (!shop) throw new NotFoundException('Toko tidak ditemukan');
    return shop;
  }

  private customerSummary(
    conversation: CustomerConversation,
    unreadCount: number,
  ) {
    const lastMessage = conversation.messages[0] ?? null;
    return {
      id: conversation.id,
      shop: conversation.shop,
      lastMessage,
      unreadCount,
      lastMessageAt: conversation.lastMessageAt,
    };
  }

  private ownerSummary(conversation: OwnerConversation, unreadCount: number) {
    const lastMessage = conversation.messages[0] ?? null;
    return {
      id: conversation.id,
      customer: conversation.customer,
      lastMessage,
      unreadCount,
      lastMessageAt: conversation.lastMessageAt,
    };
  }

  async customerConversations(customerId: string) {
    const conversations = await this.prisma.conversation.findMany({
      where: { customerId },
      orderBy: { lastMessageAt: 'desc' },
      include: {
        shop: { select: SHOP_SELECT },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: LAST_MESSAGE_SELECT,
        },
      },
    });

    const data = await Promise.all(
      conversations.map(async (conversation) => {
        const unreadCount = await this.prisma.chatMessage.count({
          where: {
            conversationId: conversation.id,
            senderId: { not: customerId },
            createdAt: { gt: conversation.customerLastReadAt ?? EPOCH },
          },
        });
        return this.customerSummary(conversation, unreadCount);
      }),
    );

    return { data };
  }

  async startCustomerConversation(customerId: string, shopSlug: string) {
    const shop = await this.prisma.shop.findFirst({
      where: { slug: shopSlug, status: ShopStatus.aktif },
      select: SHOP_SELECT,
    });
    if (!shop) throw new NotFoundException('Toko tidak ditemukan');

    const now = new Date();
    const conversation = await this.prisma.conversation.upsert({
      where: { shopId_customerId: { shopId: shop.id, customerId } },
      update: { customerLastReadAt: now },
      create: {
        shopId: shop.id,
        customerId,
        customerLastReadAt: now,
      },
      include: {
        shop: { select: SHOP_SELECT },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: LAST_MESSAGE_SELECT,
        },
      },
    });

    const unreadCount = await this.prisma.chatMessage.count({
      where: {
        conversationId: conversation.id,
        senderId: { not: customerId },
        createdAt: { gt: conversation.customerLastReadAt ?? EPOCH },
      },
    });

    return { data: this.customerSummary(conversation, unreadCount) };
  }

  async customerMessages(customerId: string, conversationId: string) {
    const conversation = await this.prisma.conversation.findFirst({
      where: { id: conversationId, customerId },
      include: { shop: { select: SHOP_SELECT } },
    });
    if (!conversation)
      throw new NotFoundException('Percakapan tidak ditemukan');

    const messages = await this.prisma.chatMessage.findMany({
      where: { conversationId },
      orderBy: { createdAt: 'asc' },
      take: 500,
    });

    await this.prisma.conversation.update({
      where: { id: conversationId },
      data: { customerLastReadAt: new Date() },
    });

    return {
      data: {
        conversation: {
          id: conversation.id,
          shop: conversation.shop,
        },
        messages,
      },
    };
  }

  async customerSend(customerId: string, conversationId: string, body: string) {
    const conversation = await this.prisma.conversation.findFirst({
      where: { id: conversationId, customerId },
      select: { id: true },
    });
    if (!conversation)
      throw new NotFoundException('Percakapan tidak ditemukan');

    const message = await this.prisma.chatMessage.create({
      data: { conversationId, senderId: customerId, body },
    });

    await this.prisma.conversation.update({
      where: { id: conversationId },
      data: {
        lastMessageAt: message.createdAt,
        customerLastReadAt: message.createdAt,
      },
    });

    return { data: message };
  }

  async ownerConversations(ownerId: string) {
    const shop = await this.getOwnedShop(ownerId);
    const conversations = await this.prisma.conversation.findMany({
      where: { shopId: shop.id },
      orderBy: { lastMessageAt: 'desc' },
      include: {
        customer: { select: CUSTOMER_SELECT },
        messages: {
          orderBy: { createdAt: 'desc' },
          take: 1,
          select: LAST_MESSAGE_SELECT,
        },
      },
    });

    const data = await Promise.all(
      conversations.map(async (conversation) => {
        const unreadCount = await this.prisma.chatMessage.count({
          where: {
            conversationId: conversation.id,
            senderId: conversation.customerId,
            createdAt: { gt: conversation.ownerLastReadAt ?? EPOCH },
          },
        });
        return this.ownerSummary(conversation, unreadCount);
      }),
    );

    return { data };
  }

  async ownerMessages(ownerId: string, conversationId: string) {
    const shop = await this.getOwnedShop(ownerId);
    const conversation = await this.prisma.conversation.findFirst({
      where: { id: conversationId, shopId: shop.id },
      include: { customer: { select: CUSTOMER_SELECT } },
    });
    if (!conversation)
      throw new NotFoundException('Percakapan tidak ditemukan');

    const messages = await this.prisma.chatMessage.findMany({
      where: { conversationId },
      orderBy: { createdAt: 'asc' },
      take: 500,
    });

    await this.prisma.conversation.update({
      where: { id: conversationId },
      data: { ownerLastReadAt: new Date() },
    });

    return {
      data: {
        conversation: {
          id: conversation.id,
          customer: conversation.customer,
          shop,
        },
        messages,
      },
    };
  }

  async ownerSend(ownerId: string, conversationId: string, body: string) {
    const shop = await this.getOwnedShop(ownerId);
    const conversation = await this.prisma.conversation.findFirst({
      where: { id: conversationId, shopId: shop.id },
      select: { id: true },
    });
    if (!conversation)
      throw new NotFoundException('Percakapan tidak ditemukan');

    const message = await this.prisma.chatMessage.create({
      data: { conversationId, senderId: ownerId, body },
    });

    await this.prisma.conversation.update({
      where: { id: conversationId },
      data: {
        lastMessageAt: message.createdAt,
        ownerLastReadAt: message.createdAt,
      },
    });

    return { data: message };
  }
}
