import { IsString, IsNotEmpty, IsUUID, IsOptional, IsBoolean } from 'class-validator'; // Rule 36

export class SendNotificationDto {
  @IsUUID()
  userId: string;

  @IsString()
  @IsNotEmpty()
  type: string;

  @IsString()
  @IsNotEmpty()
  message: string;

  @IsOptional()
  @IsBoolean()
  sendEmail?: boolean;
}
