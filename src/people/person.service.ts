import {
    BadRequestException,
    Injectable,
    NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { PersonModel } from './model/person.model';
import { Person } from './schemas/person.schema';
import { randomUUID } from 'crypto';


@Injectable({
}
)
export class PersonService {
    constructor(
        @InjectModel(Person.name)
        private readonly personModel: Model<Person>,
    ) { }

    async create(person: PersonModel): Promise<PersonModel> {
        person.id = randomUUID();

        const result = await this.personModel.create(
            {
                ...person,
                _id: person.id
            });

        return result.toJSON() as PersonModel;
    }

    async update(
        id: string,
        person: PersonModel,
    ): Promise<PersonModel> {
        if (!id) throw new BadRequestException();

        const result = await this.personModel.findOneAndUpdate(
            { _id: id },
            person,
            { new: true },
        );

        if (!result) throw new NotFoundException();

        return result.toJSON() as PersonModel;
    }

    async findAll(): Promise<PersonModel[]> {
        const result = await this.personModel.find().exec();

        return result.map((el) => el.toJSON() as PersonModel);
    }

    async findOne(id: string): Promise<PersonModel> {
        if (!id) throw new BadRequestException();

        const result = await this.personModel
            .findOne({ _id: id })
            .exec();

        if (!result) throw new NotFoundException();

        return result.toJSON() as PersonModel;
    }

    async delete(id: string): Promise<PersonModel> {
        if (!id) throw new BadRequestException();

        const result = await this.personModel
            .findByIdAndDelete({ _id: id })
            .exec();

        return result.toJSON() as PersonModel;
    }
}
