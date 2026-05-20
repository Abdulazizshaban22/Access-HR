import { IsOptional, IsString, IsInt, IsDateString, IsNumber } from 'class-validator';

export class CreateEmployeesDto {
  @IsString()
  personNo: string;
  @IsString()
  firstName: string;
  @IsString()
  lastName: string;
  @IsString()
  email: string;
  @IsString()
  status: string;
  @IsString()
  grade: string;
}

export class UpdateEmployeesDto {
  @IsOptional()
  @IsString()
  personNo?: string;
  @IsOptional()
  @IsString()
  firstName?: string;
  @IsOptional()
  @IsString()
  lastName?: string;
  @IsOptional()
  @IsString()
  email?: string;
  @IsOptional()
  @IsString()
  status?: string;
  @IsOptional()
  @IsString()
  grade?: string;
}
