import { Transform } from 'class-transformer';
import {
  IsEmail,
  IsString,
  Matches,
  MaxLength,
  MinLength,
} from 'class-validator';

function trimString(value: unknown) {
  return typeof value === 'string' ? value.trim() : value;
}

export class RegisterCustomerDto {
  @Transform(({ value }: { value: unknown }) => trimString(value))
  @IsString({ message: 'Nama wajib diisi' })
  @MinLength(2, { message: 'Nama minimal 2 karakter' })
  @MaxLength(100, { message: 'Nama maksimal 100 karakter' })
  name!: string;

  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  )
  @IsEmail({}, { message: 'Format email tidak valid' })
  email!: string;

  @Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.replace(/[\s-]/g, '') : value,
  )
  @IsString({ message: 'Nomor HP wajib diisi' })
  @Matches(/^\+?[0-9]{8,20}$/, {
    message: 'Nomor HP 8-20 digit, boleh diawali +62',
  })
  phone!: string;

  @IsString({ message: 'Password wajib diisi' })
  @MinLength(8, { message: 'Password minimal 8 karakter' })
  @MaxLength(72, { message: 'Password maksimal 72 karakter' })
  password!: string;

  @IsString({ message: 'Konfirmasi password wajib diisi' })
  @MinLength(8, { message: 'Konfirmasi password minimal 8 karakter' })
  @MaxLength(72, { message: 'Konfirmasi password maksimal 72 karakter' })
  confirmPassword!: string;
}
