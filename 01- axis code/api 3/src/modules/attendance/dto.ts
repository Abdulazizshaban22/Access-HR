import { IsOptional, IsString, IsInt, IsDateString, IsNumber } from 'class-validator';

export class CreateAttendanceDto {
  @IsString()
  employeeId: string;
  @IsDateString()
  date: string;
  @IsDateString()
  checkIn: string;
  @IsDateString()
  checkOut: string;
  @IsString()
  method: string;
  @IsString()
  geo: string;
  @IsString()
  notes: string;
}

export class UpdateAttendanceDto {
  @IsOptional()
  @IsString()
  employeeId?: string;
  @IsOptional()
  @IsDateString()
  date?: string;
  @IsOptional()
  @IsDateString()
  checkIn?: string;
  @IsOptional()
  @IsDateString()
  checkOut?: string;
  @IsOptional()
  @IsString()
  method?: string;
  @IsOptional()
  @IsString()
  geo?: string;
  @IsOptional()
  @IsString()
  notes?: string;
}
