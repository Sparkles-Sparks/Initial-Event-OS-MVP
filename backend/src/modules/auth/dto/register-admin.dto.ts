import { IsEmail, IsString, Length } from 'class-validator';

export class RegisterAdminDto {
  @IsString()
  @Length(1, 100)
  name!: string;

  @IsEmail()
  @Length(3, 255)
  email!: string;

  @IsString()
  @Length(6, 100)
  password!: string;
}
