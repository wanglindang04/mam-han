import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";
import { Transform, Type } from "class-transformer";
import { IsInt, IsString, Length, Max, Min } from "class-validator";

export class AnswerDto {
  @ApiProperty({ minLength: 1, maxLength: 120 })
  @Transform(({ value }) => typeof value === "string" ? value.trim().normalize("NFC") : value)
  @IsString()
  @Length(1, 120)
  value!: string;
}

export class ReviewQuery {
  @ApiPropertyOptional({ default: 1 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(10_000)
  page = 1;

  @ApiPropertyOptional({ default: 20, maximum: 100 })
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  pageSize = 20;
}
