import { IsOptional, IsString, IsInt, IsDateString, IsNumber } from 'class-validator';

export class CreateDelegationsDto {
  @IsString()
  employeeId: string;
  @IsString()
  destination: string;
  @IsDateString()
  start: string;
  @IsDateString()
  end: string;
  @IsNumber()
  allowance: number;
  @IsString()
  purpose: string;
  @IsString()
  status: string;
}

export class UpdateDelegationsDto {
  @IsOptional()
  @IsString()
  employeeId?: string;
  @IsOptional()
  @IsString()
  destination?: string;
  @IsOptional()
  @IsDateString()
  start?: string;
  @IsOptional()
  @IsDateString()
  end?: string;
  @IsOptional()
  @IsNumber()
  allowance?: number;
  @IsOptional()
  @IsString()
  purpose?: string;
  @IsOptional()
  @IsString()
  status?: string;
}
