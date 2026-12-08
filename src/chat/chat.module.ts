import { Module } from '@nestjs/common';
import { ChatController } from './chat.controller';
import { OwnerChatController } from './owner-chat.controller';
import { ChatService } from './chat.service';

@Module({
  controllers: [ChatController, OwnerChatController],
  providers: [ChatService],
})
export class ChatModule {}
