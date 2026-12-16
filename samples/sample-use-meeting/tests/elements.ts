import { coreElements } from '../../../tests/core/coreElements';

export const elements = {
  ...coreElements,
  layoutContainer: 'div#layout',
  // pre-flight, with the room modes panel (BigBlueButton 4.1)
  preFlightRoomModePanel: '[data-test="preFlightRoomModePanel"]',
  preFlightRoomModeClass: '[data-test="preFlightRoomModeClass"]',
  preFlightJoinButton: 'button[data-test="preFlightJoinButton"]',
  // "Room modes" tab of the settings
  settingsSidebarButton: 'div[data-test="settingsSidebarButton"]',
  settingsRoomModeTab: '[data-test="roomModeTabButton"]',
  settingsRoomModePanel: '[data-test="settingsRoomModePanel"]',
  settingsRoomModeMeeting: '[data-test="settingsRoomModeMeeting"]',
  settingsRoomModeEditMeeting: 'button[data-test="settingsRoomModeEditMeeting"]',
  settingsRoomModeSummary: '[data-test="settingsRoomModeSummary"]',
  settingsRoomModePolls: 'input[data-test="settingsRoomModePolls"]',
  settingsRoomModeApplyChangesButton: 'button[data-test="settingsRoomModeApplyChangesButton"]',
  settingsRoomModeChangeButton: 'button[data-test="settingsRoomModeChangeButton"]',
  // the plugin
  sampleUseMeetingRoomMode: '[data-test="sampleUseMeetingRoomMode"]',
  sampleUseMeetingRoomConfig: '[data-test="sampleUseMeetingRoomConfig"]',
};
