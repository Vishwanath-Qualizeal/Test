import { Injectable } from '@nestjs/common';
import { IsBooleanString, IsNotEmpty, IsEnum, IsNumberString, IsString, ValidateIf } from 'class-validator';

enum boolFlag {
    yes = "yes",
    no = "no"
}

@Injectable()
export class AppConfig {
    static readonly definedErrMsg = "$property must not be empty or whitespace";

    @IsNumberString({}, { message: '$property must be between 1024 and 65536' })
    @IsNotEmpty({ message: AppConfig.definedErrMsg })
    PORT: string

    @IsString()
    STATIC_CONTENT_DIR: string

    @IsBooleanString()
    ENABLE_SWAGGER: string

    @IsString()
    LOG_LEVEL: string

    @IsString()
    @IsNotEmpty({ message: AppConfig.definedErrMsg })
    DB_NAME: string

    @IsString()
    DB_USERNAME: string

    @IsString()
    DB_PASSWORD: string

    @IsString()
    @IsNotEmpty({ message: AppConfig.definedErrMsg })
    DB_CONNECTION_STRING: string


    @IsString()
    @ValidateIf(obj => obj.SEALIGHTS_ON === 'true')
    SL_LABID: string

    @IsEnum(boolFlag)
    SEALIGHTS_ON: boolFlag

}
