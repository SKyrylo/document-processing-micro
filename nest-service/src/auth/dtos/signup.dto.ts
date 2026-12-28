import { Transform } from "class-transformer";
import { IsEmail, IsNotEmpty, IsString, Matches } from "class-validator";

 export class SignupDto {
    @Transform(({value}) => typeof value === "string" ? value.trim().toLowerCase() : value)
    @IsEmail()
    @IsNotEmpty()
    email!: string;

    @IsString()
    @Matches(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^a-zA-Z0-9]).{8,72}$/,
        {
            message: 'Password must contain at least one lowercase letter, one uppercase letter, one number, and one special character'
        }
    )
    password!: string;
}