# Sample UseMeeting

## What is it?

The UseMeetingPlugin is a sample to properly demonstrate useMeeting hook. It logs the meeting information in the console, and shows the room mode (`roomMode`) and the room features (`roomConfig`) in a floating window, updated whenever a moderator applies or changes the mode.

Its tests (`tests/test.spec.ts`) need BigBlueButton 4.1 or later, with the pre-flight's room modes: the moderator applies a mode in the pre-flight and changes it from the "Room modes" tab of the settings. On an older server they are skipped.

See the **Usage** section of the main README to see how to build and run plugins.
## Building the Plugin
```bash
cd $HOME/src/sample-use-meeting
npm ci
npm run build-bundle
```
The above command will generate the `dist` folder, containing the bundled JavaScript file named `SampleUseMeeting.js`. This file can be hosted on any HTTPS server along with its `manifest.json`.

If you install the Plugin separated to the manifest, remember to change the `javascriptEntrypointUrl` in the `manifest.json` to the correct endpoint.

To use the plugin in BigBlueButton, send this parameter along in create call:

```
pluginManifests=[{"url":"<your-domain>/path/to/manifest.json"}]
```

Or additionally, you can add this same configuration in the `.properties` file from `bbb-web` in `/usr/share/bbb-web/WEB-INF/classes/bigbluebutton.properties`
