import { NestFactory } from '@nestjs/core';
import { SwaggerModule, DocumentBuilder, OpenAPIObject } from '@nestjs/swagger';
import { AppModule } from './app.module';
import { AppConfig } from './config/app-config';
import helmet from 'helmet';
import { LoggerMiddleware, logger } from '@rco/logger-api';
import { mkdirSync, writeFileSync } from 'fs';
import { join } from 'path';

async function bootstrap() {


    const app = await NestFactory.create(AppModule, { bufferLogs: true });
    const configService = app.get(AppConfig);
    app.use(LoggerMiddleware());
    logger.setOptions({
      logLevel: configService.LOG_LEVEL
      });

    const port = configService.PORT;

    app.use(helmet());


    if (configService.ENABLE_SWAGGER === 'true') {
        const config = new DocumentBuilder()
            .setTitle('People API')
            .setDescription('The People API description')
            .setVersion('1.0.0')
            // .addTag('People')
            .addBearerAuth({
                type: 'http',
                description: 'Enter Bearer Token'
            })
            .build();

        const document = SwaggerModule.createDocument(app, config);
        SwaggerModule.setup('docs', app, document);

        // Write swagger config to file
        writeSwaggerConfig(document, configService.STATIC_CONTENT_DIR);
    }

    await app.listen(port);
    logger.info('Server', `Service is running on port: ${port}`);
}

function writeSwaggerConfig(document: OpenAPIObject, targetDir: string) {
    const swaggerDir = join(targetDir, 'swagger', 'v1');
    const swaggerFilePath = join(swaggerDir, 'swagger.json');

    mkdirSync(swaggerDir, { recursive: true });
    writeFileSync(swaggerFilePath, JSON.stringify(document, null, 2));
}

bootstrap();

