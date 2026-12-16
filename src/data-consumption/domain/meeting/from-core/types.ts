import { GraphqlResponseWrapper } from '../../../../core';

// The room's features as moderators switched them during the session, true meaning
// allowed. It only restricts: a feature in the meeting's disabledFeatures (set at
// create) stays off whatever this says.
export interface RoomConfig {
  virtualBackgrounds: boolean;
  userReactions: boolean;
  reactions: boolean;
  raiseHand: boolean;
  polls: boolean;
  quizzes: boolean;
  breakoutRooms: boolean;
  // Not a disabledFeatures value: the recording can be started and stopped only when
  // the create allowed it (allowStartStopRecording) and this is not false.
  allowStartStopRecording: boolean;
}

export interface Meeting {
  name: string;
  meetingId: string;
  loginUrl?: string;
  // The id of the mode a moderator applied, such as 'class'; empty while the room has none.
  roomMode?: string;
  // Can be missing while the meeting loads; after that it has all eight keys.
  roomConfig?: RoomConfig | null;
}

export type UseMeetingFunction = () => GraphqlResponseWrapper<Meeting>;
