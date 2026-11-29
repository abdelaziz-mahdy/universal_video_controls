## 2.1.0

- feat: desktop fullscreen (`defaultEnterNativeFullscreen` / `defaultExitNativeFullscreen`) runs on window_manager 0.7 and its native API (`WindowManager.instance.getCurrent()?.isFullScreen`). window_manager 0.6+ is a rewrite on nativeapi; the 0.5 API is now a deprecated bridge.
- fix(android): compile against the consuming app's `compileSdk` (at least 34), so apps on API 36+ dependencies build (#20, thanks @DaPotatoMan).
- feat: live streams (#8). Set `detectLiveStreams: true` on `MaterialVideoControlsThemeData` / `MaterialDesktopVideoControlsThemeData` to show `LIVE • 00:18` instead of the unbounded duration players report for live streams, and hide the seek bar. Off by default; see "Live streams" in the README.
- **BREAKING**: minimum Flutter `>=3.50.0` and Dart `^3.14.0`, required by window_manager 0.7. Apps on older Flutter keep resolving 2.0.2.
- chore(example): Flutter 3.50 project migration, Android Gradle 9 toolchain, file_picker 13, and an integration test that enters and leaves native fullscreen.

## 2.0.2

- fix: play/pause and volume buttons now follow a player swapped in place via `VideoControlsState.update(player:)` (they stayed subscribed to the first player's closed streams, so the icon froze after "next episode"), and resolve the player at press time rather than at build time.
- fix(desktop): play/pause on click now runs from `onTap` (arena win) instead of `onTapDown`. `onTapDown` fired on the 100ms tap deadline even when a control-bar button went on to win the gesture, so a slow click on any button also toggled playback.

## 2.0.1

- chore: guard example screens with an initialization check (fixes analyzer `unused_field` warnings; avoids rendering uninitialized controllers).
- chore: add a `format` melos script.

## 2.0.0

- feat: add Swift Package Manager support for iOS and macOS (CocoaPods still supported).
- **BREAKING**: raise minimum Flutter to `>=3.41.0` and Dart SDK to `^3.11.0`, required by the Swift Package Manager `FlutterFramework` integration.
- **BREAKING**: raise iOS deployment target from 12.0 to 13.0 (Flutter no longer supports iOS 12).

## 1.1.1

- chore: updated window_mananger from ^0.4.0 to ^0.5.1  

## 1.1.0

- chore: upgrade volume_controller and screen_brightness dependencies and refactor related code

## 1.0.27

- Fix: subtitle call only setstate if mounted

## 1.0.26

- Fix: improve responsiveness of showing controls on mobile

## 1.0.25

- Fix subtitle view not listening after changing the player

## 1.0.24

- Update readme to fix credit link

## 1.0.23

- Added setSubtitle method to allow using your own subtitle parser

## 1.0.22

- Update screen_brightness to 2.0.0

## 1.0.21

- fixed fullScreen not resubscribing after player changes
- fixed web fullScreen playback where it pauses when going to fullScreen

## 1.0.20

- Update to web 1.0.0

## 1.0.19

- Improved check for listener

## 1.0.18

- fixed streams not being listened to when updating controller

## 1.0.17

- update deps (window_manager)

## 1.0.16

- update method gets called internally when any of the params are changed.
- fix wakelock disabled when playing

## 1.0.15

- loosen dart sdk required version

## 1.0.14

- Added player to update function to pass player update to fullscreen widget for a cause of changing the player and user is in fullscreen.

## 1.0.13

- remove drag on desktop changes volume.

## 1.0.12

- Improving Hide and show controls logic.

## 1.0.11

- Exposed hide and show controls methods to be controlled using code.

## 1.0.10

- update the arrows left and right seek from 2 sec to 5 sec to match youtube.

## 1.0.9

- fix web.

## 1.0.8

- fix readme link.

## 1.0.7

- fix pub points

## 1.0.6

- fix specific dispose error, in certain conditions.

## 1.0.5

- fix web pause on full screen.
- Added demo to readme.

## 1.0.4

- Updated readme.
- Fixed Fullscreen on web.

## 1.0.3

- Updated readme.

## 1.0.1

- Fix readme images.

## 1.0.0

- Initial release.
