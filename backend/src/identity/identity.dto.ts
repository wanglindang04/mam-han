import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Transform } from "class-transformer";
import {
  Equals,
  IsEmail,
  IsIn,
  IsString,
  Length,
  Matches,
  MaxLength,
  ValidateIf,
} from "class-validator";

import { systemAvatarIds } from "./avatars";

const trimmed = Transform(({ value }) =>
  typeof value === "string" ? value.trim() : value,
);
const provided = ValidateIf((_object, value) => value !== undefined);

export class LoginDto {
  @ApiProperty({ format: "email" })
  @trimmed
  @IsEmail()
  @MaxLength(254)
  email!: string;

  @ApiProperty({ minLength: 1, maxLength: 128, format: "password" })
  @IsString()
  @Length(1, 128)
  password!: string;

  @ApiPropertyOptional()
  @provided
  @IsString()
  @Matches(/^(\d{6}|R-[A-Za-z0-9_-]{16})$/)
  otp?: string;
}

export class RegisterDto extends LoginDto {
  @ApiProperty({ minLength: 12, maxLength: 128, format: "password" })
  @Length(12, 128)
  declare password: string;

  @ApiProperty({ minLength: 2, maxLength: 60 })
  @trimmed
  @IsString()
  @Length(2, 60)
  displayName!: string;

  @ApiPropertyOptional()
  @provided
  @Equals(true)
  acceptPolicy?: boolean;
}

export class AvatarDto {
  @ApiProperty({ enum: systemAvatarIds, nullable: true, description: "null để bỏ avatar, hiện chữ cái đầu của tên" })
  @ValidateIf((_object, value) => value !== null)
  @IsIn(systemAvatarIds)
  avatarId!: string | null;
}

export class PreferencesDto {
  @ApiPropertyOptional({ enum: ["vi-VN", "en-US"] })
  @provided
  @IsIn(["vi-VN", "en-US"])
  uiLocale?: string;

  @ApiPropertyOptional({ enum: ["vi", "en"] })
  @provided
  @IsIn(["vi", "en"])
  supportLocale?: string;

  @ApiPropertyOptional({ enum: ["simplified", "traditional", "both"] })
  @provided
  @IsIn(["simplified", "traditional", "both"])
  scriptPreference?: string;

  @ApiPropertyOptional({ enum: ["always", "onTap", "hide"] })
  @provided
  @IsIn(["always", "onTap", "hide"])
  pinyinMode?: string;

  @ApiPropertyOptional()
  @provided
  @IsString()
  @Length(1, 80)
  timezone?: string;
}

export class LearningProfileDto {
  @ApiProperty({
    enum: ["hsk", "conversation", "work", "writing", "curiosity"],
  })
  @IsIn(["hsk", "conversation", "work", "writing", "curiosity"])
  goal!: string;

  @ApiProperty({ enum: ["new", "beginner", "returning"] })
  @IsIn(["new", "beginner", "returning"])
  level!: string;

  @ApiProperty({ enum: [5, 10, 15, 25], type: Number })
  @IsIn([5, 10, 15, 25])
  dailyMinutes!: number;
}
