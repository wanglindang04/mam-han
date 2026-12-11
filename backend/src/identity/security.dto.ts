import { ApiProperty } from "@nestjs/swagger";
import {
  IsBoolean,
  IsEmail,
  IsString,
  Length,
  Matches,
  MaxLength,
} from "class-validator";

export class RecoveryRequestDto {
  @ApiProperty({ format: "email" }) @IsEmail() @MaxLength(254) email!: string;
}
export class AccountTokenDto {
  @ApiProperty() @IsString() @Matches(/^[A-Za-z0-9_-]{43}$/) token!: string;
}
export class ResetPasswordDto extends AccountTokenDto {
  @ApiProperty({ minLength: 12, maxLength: 128 })
  @IsString()
  @Length(12, 128)
  password!: string;
}
export class PasswordProofDto {
  @ApiProperty({ format: "password" })
  @IsString()
  @Length(1, 128)
  password!: string;
}
export class MfaCodeDto {
  @ApiProperty() @IsString() @Matches(/^\d{6}$/) code!: string;
}
export class DisableMfaDto extends PasswordProofDto {
  @ApiProperty()
  @IsString()
  @Matches(/^(\d{6}|R-[A-Za-z0-9_-]{16})$/)
  code!: string;
}
export class ConsentDto {
  @ApiProperty() @IsBoolean() accepted!: boolean;
}
export class ChangePasswordDto extends PasswordProofDto {
  @ApiProperty({minLength:12,maxLength:128}) @IsString() @Length(12,128) newPassword!:string;
}
