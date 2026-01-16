import { Test, TestingModule } from '@nestjs/testing';
import { PeopleController } from './people.controller';
import { PersonModel } from './model/person.model';
import { PersonService } from './person.service';

describe('People Controller', () => {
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

    let controller: PeopleController;
    let service: PersonService;
    const createPersonDto: PersonModel = getModels(1)[0];

    const mockPerson = getModels(1)[0];
    (<any>mockPerson).id = 'a id';

    beforeEach(async () => {
        const module: TestingModule = await Test.createTestingModule({
            controllers: [PeopleController],
            providers: [
                {
                    provide: PersonService,
                    useValue: {
                        findAll: jest.fn().mockResolvedValue(getModels(3)),
                        create: jest.fn().mockResolvedValue(createPersonDto),
                        findOne: jest.fn().mockResolvedValue(mockPerson),
                        update: jest.fn().mockResolvedValue(mockPerson),
                        delete: jest.fn().mockResolvedValue(mockPerson),
                    },
                },
            ],
        }).compile();

        controller = module.get<PeopleController>(
            PeopleController,
        );
        service = module.get<PersonService>(PersonService);
    });

    describe('create()', () => {
        it('should create a new Person', async () => {
            const createSpy = jest
                .spyOn(service, 'create')
                .mockResolvedValueOnce(mockPerson);

            await controller.create(createPersonDto);
            expect(createSpy).toHaveBeenCalledWith(createPersonDto);
        });
    });
    describe('update()', () => {
        it('should update a Person', async () => {
            const updateSpy = jest
                .spyOn(service, 'update')
                .mockResolvedValueOnce(createPersonDto);

            await controller.update('', createPersonDto);
            expect(updateSpy).toHaveBeenCalledWith('', createPersonDto);
        });
    });

    describe('findAll()', () => {
        it('should return an array of Person', async () => {
            expect(controller.findAll()).resolves.toEqual(getModels(3));
            expect(service.findAll).toHaveBeenCalled();
        });
    });

    describe('findOne()', () => {
        it('should return a Person', async () => {
            expect(controller.findOne('')).resolves.toEqual(mockPerson);
            expect(service.findOne).toHaveBeenCalled();
        });
    });

    describe('delete()', () => {
        it('should delete a Person', async () => {
            expect(controller.delete('')).resolves.toEqual(mockPerson);
            expect(service.delete).toHaveBeenCalled();
        });
    });
});
