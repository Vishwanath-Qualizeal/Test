import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Person, PersonSchema } from './schemas/person.schema';
import { PeopleController } from './people.controller';
import { PersonService } from './person.service';
import { PersonModel } from './model/person.model';

@Module({
    imports: [
        MongooseModule.forFeature([
            { name: Person.name, schema: PersonSchema },
        ]),
        PersonModel,
    ],
    controllers: [PeopleController],
    providers: [PersonService],
})
export class PeopleModule {}
