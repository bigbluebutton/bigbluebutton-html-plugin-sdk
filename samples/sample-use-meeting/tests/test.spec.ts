/* eslint-disable import/no-extraneous-dependencies */
import { expect } from '@playwright/test';
import type { RoomConfig } from 'bigbluebutton-html-plugin-sdk';
import { createSampleTest } from '../../../tests/core/fixtures/sampleFixture';
import { checkPluginAvailability } from '../../../tests/core/fixtures/sampleBeforeAll';
import { Sample } from '../../../tests/core/sample';
import { elements as e } from './elements';
import { ELEMENT_WAIT_EXTRA_LONG_TIME, ELEMENT_WAIT_LONGER_TIME } from '../../../tests/core/constants';

// The moderator joins through the pre-flight with the room modes panel, which
// the plugin can only read once the room has started.
const ROOM_MODES_JOIN_PARAMETER = 'userdata-bbb_pre_flight=true&userdata-bbb_pre_flight_room_modes=true';

const { test, setPluginUrl, getPluginUrl } = createSampleTest({
  envVarName: 'USE_MEETING_URL',
  getPluginUrl: () => process.env.USE_MEETING_URL,
  initOptions: {
    joinParameter: ROOM_MODES_JOIN_PARAMETER,
    shouldCheckAllInitialSteps: false,
    shouldCloseAudioModal: false,
  },
});

const ALL_ALLOWED: RoomConfig = {
  virtualBackgrounds: true,
  userReactions: true,
  reactions: true,
  raiseHand: true,
  polls: true,
  quizzes: true,
  breakoutRooms: true,
  allowStartStopRecording: true,
};

// Room modes came with BigBlueButton 4.1. An older client still loads this SDK
// version, so the cases skip there instead of waiting for a panel it never shows.
const skipBeforeRoomModes = async (sampleTest: Sample) => {
  const { page } = sampleTest.modPage;
  await page.waitForFunction(() => window.meetingClientSettings?.public, null, {
    timeout: ELEMENT_WAIT_EXTRA_LONG_TIME,
  });
  const version: string = await page.evaluate(
    () => window.meetingClientSettings.public.app?.bbbServerVersion || '',
  );
  const [major, minor] = (version.match(/^(\d+)\.(\d+)/) || []).slice(1).map(Number);
  test.skip(
    major < 4 || (major === 4 && minor < 1),
    `room modes need BigBlueButton 4.1 or later, the server is ${version}`,
  );
};

// The moderator applies Class in the pre-flight and starts the room.
const startsWithClass = async (sampleTest: Sample) => {
  const { modPage } = sampleTest;
  await skipBeforeRoomModes(sampleTest);
  await modPage.hasElement(
    e.preFlightRoomModePanel,
    'should display the room mode panel to the moderator of a room with no mode',
    ELEMENT_WAIT_EXTRA_LONG_TIME,
  );
  await modPage.page.click(e.preFlightRoomModeClass);
  await modPage.page.click(e.preFlightJoinButton);
  await modPage.page.waitForSelector(e.layoutContainer, { timeout: ELEMENT_WAIT_EXTRA_LONG_TIME });
  // Plugins load after the join, slower on a server that has just started.
  await modPage.hasElement(
    e.sampleUseMeetingRoomMode,
    "should display the plugin's window once the room starts",
    ELEMENT_WAIT_EXTRA_LONG_TIME,
  );
};

const openRoomModeTab = async (sampleTest: Sample) => {
  const { modPage } = sampleTest;
  await modPage.page.click(e.settingsSidebarButton);
  await modPage.page.click(e.settingsRoomModeTab);
  await modPage.hasElement(e.settingsRoomModePanel, 'should display the room modes tab');
};

const changeRoomMode = async (sampleTest: Sample) => {
  const { modPage } = sampleTest;
  await modPage.page.click(e.settingsRoomModeChangeButton);
  await modPage.wasRemoved(e.settingsRoomModePanel, 'should close the settings once the mode is changed');
};

const expectRoomMode = async (sampleTest: Sample, roomMode: string, message: string) => {
  await expect(
    sampleTest.modPage.getLocator(e.sampleUseMeetingRoomMode),
    message,
  ).toHaveText(roomMode, { timeout: ELEMENT_WAIT_LONGER_TIME });
};

const expectRoomConfig = async (sampleTest: Sample, roomConfig: RoomConfig, message: string) => {
  await expect.poll(async () => {
    const text = await sampleTest.modPage.getLocator(e.sampleUseMeetingRoomConfig).textContent();
    return JSON.parse(text || 'null');
  }, { message, timeout: ELEMENT_WAIT_LONGER_TIME }).toEqual(roomConfig);
};

test.describe.parallel('Use meeting: room mode and room features', () => {
  test.beforeAll(checkPluginAvailability({
    pluginName: 'sample-use-meeting',
    envVarName: 'USE_MEETING_URL',
    setPluginUrl,
    getPluginUrl,
  }));

  test('should show the room mode applied in the pre-flight right after the join', async ({ sampleTest }) => {
    await startsWithClass(sampleTest);
    await expectRoomMode(sampleTest, 'class', 'should show the class mode applied in the pre-flight');
    await expectRoomConfig(sampleTest, ALL_ALLOWED, 'should show every feature of the room allowed');
  });

  test('should update the room mode when a moderator changes it', async ({ sampleTest }) => {
    await startsWithClass(sampleTest);
    await expectRoomMode(sampleTest, 'class', 'should show the class mode before the change');

    await openRoomModeTab(sampleTest);
    await sampleTest.modPage.page.click(e.settingsRoomModeMeeting);
    await changeRoomMode(sampleTest);

    await expectRoomMode(sampleTest, 'meeting', 'should show the meeting mode without reloading the page');
    await expectRoomConfig(sampleTest, ALL_ALLOWED, 'should keep every feature of the room allowed');
  });

  test('should show a feature turned off with the room mode as false', async ({ sampleTest }) => {
    await startsWithClass(sampleTest);
    await expectRoomConfig(sampleTest, ALL_ALLOWED, 'should show every feature allowed before the change');

    await openRoomModeTab(sampleTest);
    await sampleTest.modPage.page.click(e.settingsRoomModeEditMeeting);
    await sampleTest.modPage.hasElement(e.settingsRoomModeSummary, "should open the meeting mode's summary");
    await sampleTest.modPage.getLocator(e.settingsRoomModePolls).uncheck();
    await sampleTest.modPage.page.click(e.settingsRoomModeApplyChangesButton);
    await changeRoomMode(sampleTest);

    await expectRoomMode(sampleTest, 'meeting', 'should show the meeting mode');
    // The Polls switch covers polls and quizzes.
    await expectRoomConfig(
      sampleTest,
      { ...ALL_ALLOWED, polls: false, quizzes: false },
      'should show polls and quizzes turned off',
    );
  });
});
