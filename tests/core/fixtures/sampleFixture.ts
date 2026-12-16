/* eslint-disable import/no-extraneous-dependencies */
import { test as base } from '@playwright/test';
import { Sample } from '../sample';
import { encodeCustomParams } from '../helpers';
import { getMediaBridgeCreateParam } from '../mediaBridge';
import { InitOptions } from '../sessionPage';

export interface SampleTestFixtures {
  sampleTest: Sample;
}

export type SampleTestConfig = {
  envVarName: string;
  getPluginUrl?: () => string | undefined;
  // Passed on to the moderator's page. createParameter is added to the plugin's
  // manifest and the media bridge parameters.
  initOptions?: Omit<InitOptions, 'fullName'>;
};

export function createSampleTest(config: SampleTestConfig) {
  let pluginUrl: string | undefined = process.env[config.envVarName];

  const test = base.extend<SampleTestFixtures>({
    sampleTest: async ({ browser, context, page }, use) => {
      const customUrl = config.getPluginUrl?.() || pluginUrl;
      if (!customUrl) {
        throw new Error(`Plugin URL is not set. Either set ${config.envVarName} environment variable or ensure beforeAll has run successfully.`);
      }

      const createParameter = [
        encodeCustomParams(`pluginManifests=${JSON.stringify([{ url: customUrl }])}`),
        getMediaBridgeCreateParam(),
        config.initOptions?.createParameter,
      ].filter(Boolean).join('&');
      const sampleTest = new Sample({ browser, context });
      await sampleTest.initModPage(page, { ...config.initOptions, createParameter });
      await use(sampleTest);
    },
  });

  return {
    test,
    setPluginUrl: (url: string) => {
      pluginUrl = url;
    },
    getPluginUrl: () => pluginUrl,
  };
}
