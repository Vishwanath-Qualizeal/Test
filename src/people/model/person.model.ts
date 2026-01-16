import { ApiProperty } from "@nestjs/swagger";

export class PersonModel {
    @ApiProperty({ name: 'id', type: 'string' })
    id?: string;
    @ApiProperty({ name: 'firstName', type: 'string' })
    readonly firstName: string;
    @ApiProperty({ name: 'lastName', type: 'string' })
    readonly lastName: string;
    @ApiProperty({ name: 'email', type: 'string' })
    readonly email: string;
    @ApiProperty({ name: 'age', type: 'number' })
    readonly age: number;
}
