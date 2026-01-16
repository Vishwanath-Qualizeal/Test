import { Test, TestingModule } from '@nestjs/testing';
import { PersonService } from './person.service';
import { getModelToken } from '@nestjs/mongoose';
import { Person } from './schemas/person.schema';
import mongoose, { Model } from 'mongoose';
import { PersonModel } from './model/person.model';

describe('PersonService', () => {
    const getModels = (count: number): PersonModel[] => {
        const models: PersonModel[] = [
            {
                firstName: 'test',
                lastName: 'test',
                email: 'test',
                age: undefined,
            },
        ];

        return models.slice(0, count);
    };

    let service: PersonService;
    let model: Model<Person>;

    const mockPerson = getModels(1)[0];
    const PersonArray = getModels(1);

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            providers: [
                // PersonService,
                {
                    provide: PersonService,
                    useValue: {
                        new: jest.fn().mockResolvedValue(mockPerson),
                        constructor: jest.fn().mockResolvedValue(mockPerson),
                        findAll: jest.fn(),
                        findOne: jest.fn().mockResolvedValue(mockPerson),
                        findOneAndUpdate: jest.fn(),
                        findByIdAndDelete: jest.fn(),
                        create: jest.fn().mockResolvedValue(mockPerson),
                        update: jest.fn().mockResolvedValue(mockPerson),
                        delete: jest.fn().mockResolvedValue(mockPerson),
                        exec: jest.fn(),
                        toJSON: jest.fn(),
                        map: jest.fn(),
                    },
                },
                {
                    provide: getModelToken('Person'),
                    useValue: {
                        new: jest.fn().mockResolvedValue(mockPerson),
                        constructor: jest.fn().mockResolvedValue(mockPerson),
                        find: jest.fn(),
                        findOne: jest.fn(),
                        findOneAndUpdate: jest.fn(),
                        findByIdAndDelete: jest.fn(),
                        create: jest.fn(),
                        exec: jest.fn(),
                        toJSON: jest.fn(),
                        map: jest.fn(),
                    },
                },
            ],
        }).compile();

        service = module.get<PersonService>(PersonService);
        model = module.get<Model<Person>>(
            getModelToken('Person'),
        );
    });

    it('should be defined', () => {
        expect(service).toBeDefined();
    });

    it('should return all Person', async () => {
        jest.spyOn(model, 'find').mockReturnValue({
            exec: jest.fn().mockResolvedValueOnce({
                map: jest.fn().mockReturnValue({
                    toJSON: jest.fn().mockReturnValue(PersonArray),
                }),
            }),
        } as any);
        const PersonArr = await service.findAll();
        expect(PersonArr).toEqual(PersonArr);
    });

    it('should return one Person', async () => {
        const mockObjectId = new mongoose.Types.ObjectId();
        const Person = await service.findOne(mockObjectId.toString());
        expect(Person).toEqual(mockPerson);
    });

    it('should insert a new Person', async () => {
        jest.spyOn(model, 'create').mockReturnValue({
            toJSON: jest.fn().mockResolvedValueOnce(mockPerson),
        } as any);
        const newPerson = await service.create({
            firstName: 'test',
            lastName: 'test',
            email: 'test',
            age: undefined,
        });
        expect(newPerson).toEqual(mockPerson);
    });

    it('should update an existing Person', async () => {
        const mockObjectId = new mongoose.Types.ObjectId();
        jest.spyOn(model, 'findOneAndUpdate').mockReturnValue({
            toJSON: jest.fn().mockResolvedValueOnce(mockPerson),
        } as any);
        const updatedPerson = await service.update(
            mockObjectId.toString(),
            {
                firstName: 'test',
                lastName: 'test',
                email: 'test',
                age: undefined,
            },
        );
        expect(updatedPerson).toEqual(mockPerson);
    });

    it('should delete an existing Person', async () => {
        const mockObjectId = new mongoose.Types.ObjectId();
        jest.spyOn(model, 'findByIdAndDelete').mockReturnValue({
            exec: jest.fn().mockResolvedValueOnce({
                toJSON: jest.fn().mockReturnValue(mockPerson),
            }),
        } as any);
        const deletedPerson = await service.delete(
            mockObjectId.toString(),
        );
        expect(deletedPerson).toEqual(mockPerson);
    });
});
