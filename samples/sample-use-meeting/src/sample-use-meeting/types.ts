import { Meeting } from 'bigbluebutton-html-plugin-sdk';

interface SampleUseMeetingPluginProps {
    pluginName: string,
    pluginUuid: string,
}

type MeetingInfoProps = Pick<Meeting, 'roomMode' | 'roomConfig'>;

export { SampleUseMeetingPluginProps, MeetingInfoProps };
