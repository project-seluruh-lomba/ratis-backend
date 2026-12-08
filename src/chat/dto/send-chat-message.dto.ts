import { Transform } from 'class-transformer';
import { IsString, MaxLength, MinLength } from 'class-validator';

export class SendChatMessageDto {
  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MinLength(1, { message: 'Pesan tidak boleh kosong' })
  @MaxLength(1000, { message: 'Pesan maksimal 1000 karakter' })
  body!: string;
}
