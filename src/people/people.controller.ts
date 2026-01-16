import {
    Body,
    Controller,
    Delete,
    Get,
    Param,
    Post,
    Put,
} from '@nestjs/common';
import {
    PersonModel
} from './model/person.model';
import { PersonService } from './person.service';
import { ApiBearerAuth, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';

@ApiBearerAuth()
@ApiTags('people')
@Controller('people')
export class PeopleController {
    constructor(
        private readonly personService: PersonService,
    ) { }

    @Post()
    @ApiOperation({ summary: 'Creates a new person and stores it in the database.' })
    @ApiResponse({ status: 201, description: 'The person has been successfully created.', type: PersonModel })
    @ApiResponse({ status: 400, description: 'Invalid input.' })
    async create(
        @Body() createPerson: PersonModel,
    ): Promise<PersonModel> {
        return await this.personService.create(createPerson);
    }

    @Put(':id')
    @ApiOperation({ summary: 'Updates the details of an existing person' })
    @ApiResponse({ status: 200, description: 'The person has been successfully updated.', type: PersonModel })
    @ApiResponse({ status: 404, description: 'Person not found.' })
    async update(
        @Param('id') id: string,
        @Body() updatePerson: PersonModel,
    ): Promise<PersonModel> {
        return await this.personService.update(id, updatePerson);
    }

    @Get()
    @ApiOperation({ summary: 'Retrieves a list of all people in the database.' })
    @ApiResponse({ status: 200, description: 'List of people retrieved successfully.', type: [PersonModel] })
    async findAll(): Promise<PersonModel[]> {
        return await this.personService.findAll();
    }

    @Get(':id')
    @ApiOperation({ summary: 'Retrieves a person based on their ID.' })
    @ApiResponse({ status: 200, description: 'person retrieved successfully.', type: PersonModel })
    @ApiResponse({ status: 404, description: 'person not found.' })
    async findOne(@Param('id') id: string): Promise<PersonModel> {
        return await this.personService.findOne(id);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Deletes a person based on their ID' })
    @ApiResponse({ status: 200, description: 'person deleted successfully.' })
    @ApiResponse({ status: 404, description: 'person not found.' })
    async delete(@Param('id') id: string) {
        return await this.personService.delete(id);
    }
}
