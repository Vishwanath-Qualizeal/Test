import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { PeopleModule } from './people/people.module';
import { ConfigModule } from '@nestjs/config';
import { AppConfig } from './config/app-config';
import { TerminusModule } from '@nestjs/terminus';
import * as morgan from 'morgan';
import { HealthController } from './health.controller';
import { getConfig, validateConfig } from './helpers/config-helper';
import { ServeStaticModule } from '@nestjs/serve-static';


@Module({
    imports: [
        TerminusModule,
        ConfigModule.forRoot({
            expandVariables: true,
            cache: true,
            validate: validateConfig
        }),
        ServeStaticModule.forRoot({
            rootPath: getConfig().STATIC_CONTENT_DIR
        }),
        MongooseModule.forRootAsync({
            imports: [AppModule],
            useFactory: async (appConfig: AppConfig) => ({
                uri: appConfig.DB_CONNECTION_STRING,
            }),
            inject: [AppConfig],
        }),
        PeopleModule,
    ],
    controllers: [HealthController],
    providers: [{ provide: AppConfig, useValue: getConfig() }],
    exports: [AppConfig]
})
export class AppModule implements NestModule {
    constructor(private appConfig: AppConfig) { }

    configure(consumer: MiddlewareConsumer) {

        const format = (tokens, req, res) => {
            morgan.token('correlationId', () => { return req.headers['x-request-id']?.toString() });
            return [
                req.hostname,
                tokens.method(req, res),
                tokens.url(req, res),
                tokens.status(req, res),
                tokens.res(req, res, 'content-length'), '-',
                tokens['response-time'](req, res), 'ms',
                tokens.correlationId(req, res), '--'
            ].join(' ');
        }
        consumer.apply(morgan(format))
            .forRoutes('/');

    }
}
