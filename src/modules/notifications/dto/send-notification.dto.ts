import { IsString, IsUUID, IsBoolean, IsOptional } from 'class-validator'; // Rule 36

export class SendNotificationDto {
  @IsUUID()
  userId: string;

  @IsString()
  type: string;

  @IsString()
  message: string;

  @IsOptional()
  @IsBoolean()
  sendEmail?: boolean;
}
