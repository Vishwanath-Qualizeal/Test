import * as dotenv from 'dotenv';
import * as fs from 'fs';
import { basename } from 'path';
import { AppConfig } from '../config/app-config';
import { getConfig, hydrateVariables } from './config-helper';

jest.mock('@nestjs/config');

const ConfigSvc = AppConfig as any as jest.Mock;

dotenv.config();

describe('hydrateVariables', () => {
    const configSvcMock = new ConfigSvc();
    configSvcMock.white = "V::white";
    configSvcMock.rainbow = "V::rainbow";
    configSvcMock.hi = "V::hi";

    test('should replace variables with config values', () => {
        const value = 'value1=${white},value2=${rainbow},value3=${hi}';
        const expectedResult = 'value1=V::white,value2=V::rainbow,value3=V::hi';

        const result = hydrateVariables(value, configSvcMock);

        expect(result).toBe(expectedResult);
    });

    test('should do nothing for configs with no variables', () => {
        const value = 'this is my good value';
        const result = hydrateVariables(value, configSvcMock);

        expect(result).toBe(value);
    });
});

describe('Config', () => {
    let appConfig: AppConfig;

    beforeAll(() => {
        jest.resetAllMocks();

        jest.spyOn(fs, 'existsSync').mockImplementation(jest.fn().mockReturnValue(true));

        jest.spyOn(fs, 'readdirSync').mockImplementation(jest.fn().mockReturnValue([
            {
                name: 'DB_USERNAME',
                isDirectory: () => false
            }, 
            {
                name: 'DB_PASSWORD',
                isDirectory: () => false
            }
        ]));

        jest.spyOn(fs, 'readFileSync').mockImplementation((filepath: string) => {
            const name = basename(filepath);
            return Buffer.from(`SEC_${name}`, 'utf-8');
        });

        appConfig = getConfig();
    });

    it('should provide PORT', () => {
        expect(appConfig.PORT).toBe('3000');
    });

    it('should provide DB_NAME', () => {
        expect(appConfig.DB_NAME).toBe('people_db');
    });

    it('should provide DB_CONNECTION_STRING', () => {
        expect(appConfig.DB_CONNECTION_STRING).toBe('mongodb://127.0.0.1:27017/people_db');
    });

    it('should provide DB_USERNAME from secrets volume', () => {
        expect(appConfig.DB_USERNAME).toBe('SEC_DB_USERNAME');
    });

    it('should provide DB_PASSWORD from secrets volume', () => {
        expect(appConfig.DB_PASSWORD).toBe('SEC_DB_PASSWORD');
    });
});