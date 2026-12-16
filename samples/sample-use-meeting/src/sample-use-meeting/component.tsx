import * as React from 'react';
import * as ReactDOM from 'react-dom/client';
import { useEffect } from 'react';
import {
  BbbPluginSdk, FloatingWindow, PluginApi,
  pluginLogger,
} from 'bigbluebutton-html-plugin-sdk';
import { MeetingInfoProps, SampleUseMeetingPluginProps } from './types';

// roomMode is empty while the room has no mode, and missing on a client that
// does not send it.
const roomModeText = (roomMode?: string): string => {
  if (roomMode === undefined) return '(not sent)';
  return roomMode || '(none)';
};

function MeetingInfo({ roomMode, roomConfig }: MeetingInfoProps): React.ReactElement {
  return (
    <div style={{ padding: '8px 12px', fontSize: '0.8rem', maxWidth: '20rem' }}>
      <div>
        <strong>roomMode: </strong>
        <span data-test="sampleUseMeetingRoomMode">{roomModeText(roomMode)}</span>
      </div>
      <div>
        <strong>roomConfig:</strong>
        <pre data-test="sampleUseMeetingRoomConfig" style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
          {JSON.stringify(roomConfig ?? null, null, 1)}
        </pre>
      </div>
    </div>
  );
}

function SampleUseMeetingPlugin({ pluginUuid: uuid }: SampleUseMeetingPluginProps):
  React.ReactElement<SampleUseMeetingPluginProps> {
  BbbPluginSdk.initialize(uuid);
  const pluginApi: PluginApi = BbbPluginSdk.getPluginApi(uuid);
  const meetingInfoGraphqlResponse = pluginApi.useMeeting();
  const meetingInfo = meetingInfoGraphqlResponse?.data;

  useEffect(() => {
    setInterval(() => {
      pluginLogger.info('persisting event');
      pluginApi.persistEvent('eventFromUseMeetingSample', { foo: 'bar' });
    }, 5000);
  }, []);
  useEffect(() => {
    pluginLogger.info('Showing meeting information ', meetingInfo);
  }, [meetingInfoGraphqlResponse]);

  // Shows the room mode and the room features, updated whenever a moderator applies
  // or changes the mode.
  const roomConfigKey = JSON.stringify(meetingInfo?.roomConfig ?? null);
  useEffect(() => {
    const floatingWindow = new FloatingWindow({
      top: 80,
      left: 420,
      movable: true,
      backgroundColor: '#f1f1f1',
      boxShadow: '2px 2px 10px #777',
      contentFunction: (element: HTMLElement) => {
        const root = ReactDOM.createRoot(element);
        root.render(
          <MeetingInfo roomMode={meetingInfo?.roomMode} roomConfig={meetingInfo?.roomConfig} />,
        );
        return root;
      },
    });
    pluginApi.setFloatingWindows([floatingWindow]);
  }, [meetingInfo?.roomMode, roomConfigKey]);
  return null;
}

export default SampleUseMeetingPlugin;
