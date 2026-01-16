import { BadRequestException } from '@nestjs/common';
import { logger } from '@rco/logger-api';
import { plainToInstance } from 'class-transformer';
import { ValidationError, validate } from 'class-validator';
import { existsSync, readFileSync, readdirSync } from 'fs';
import { join } from 'path';
import { AppConfig } from '../config/app-config';

export const getConfig = (): AppConfig => {
    const vars = { 
        ...process.env,
        ...getSecretsFromDir()
    };

    const keys = Object.keys(vars);

    for (const key of keys) {
        vars[key] = hydrateVariables(vars[key], vars);
    }

    return plainToInstance(AppConfig, vars, {});
}

export async function validateConfig() {
    const appConfig = getConfig();

    const errors = await validate(appConfig, {
        validationError: { target: false }
    });

    let shouldAbortAppStart = false;

    if (errors.length > 0) {
        shouldAbortAppStart = logValidationErrors(errors);
    }
    if (shouldAbortAppStart) {
        throw new BadRequestException("Configurational values missing");
    }

    return appConfig;
}

export function hydrateVariables(value: string, appConfig: Record<string, string>): string {
    if (!value || !value.includes('${')) {
        return value;
    }

    const pattern = /\$\{(?<var>.+?)\}/;
    let result;

    while ((result = pattern.exec(value)) !== null) {
        const key = result[1];
        const configValue = appConfig[key];

        value = value.replace(result[0], configValue);
    }

    return value;
}

function logValidationErrors(errors: ValidationError[]) {
    let requiredConfigsMissing = false;

    for (const err of errors) {

        const constraint = err.constraints

        if ("isNotEmpty" in constraint) {
            logger.error('Validation Error', constraint["isNotEmpty"]);
            requiredConfigsMissing = true;
            continue;
        }

        for (const msg in constraint) {
            logger.warn('Validation Warning', constraint[msg]);
        }

    }

    return requiredConfigsMissing;
}

function getSecretsFromDir(): Record<string, string> {
    const secrets: Record<string, string> = {};
    const secretsPath = process.env.SECRETS_PATH || join(__dirname, '..', 'secrets');

    logger.info('Config', `Reading secrets from path: '${secretsPath}'`);
    
    if (!secretsPath || !existsSync(secretsPath)) {
        logger.info('Config', 'Secrets path is not provided or does not exist. Skipping reading secrets.');
        return secrets;
    }

    const fileEntries = readdirSync(secretsPath, { withFileTypes: true });

    for (const fileEntry of fileEntries) {
        if (fileEntry.isDirectory() || fileEntry.name.startsWith('..')) continue;
        
        const filePath = join(secretsPath, fileEntry.name);

        logger.info('Config', `Reading secret from file: '${fileEntry.name}'`);

        try {
            secrets[fileEntry.name] = readFileSync(filePath).toString();

            logger.info('Config', `Secret '${fileEntry.name}' read successfully.`);
        } catch(err) {
            logger.error('Config', `Error reading secret file: ${fileEntry.name}. Skipping file.`);
            logger.error('Config', err.message);
        }
    }

    return secrets;
}
