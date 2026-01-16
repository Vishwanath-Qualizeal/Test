import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { AppConfig } from './config/app-config';
import {
    HealthCheck,
    HealthCheckService,
} from '@nestjs/terminus';
import { MongooseHealthIndicator } from '@nestjs/terminus';

@ApiTags('Health')  
@Controller()
export class HealthController {
    constructor(
        private db: MongooseHealthIndicator,
        private health: HealthCheckService,
        private appConfig: AppConfig,
    ) { }

    @Get('/healthz')
    @ApiOperation({ summary: 'Checks the health of the application.' })  
    @HealthCheck()
    healthCheck() {
        return this.health.check([]);
    }

    @Get('/readyz')
    @ApiOperation({ summary: 'Checks the readiness of the application and database connection.' })  
    @HealthCheck()
    statusCheck() {
        return this.health.check([
            () => this.db.pingCheck(this.appConfig.DB_NAME),
        ]);
    }

}
