// --------------------------------------------------

import 'dart:io';

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:window_manager/window_manager.dart';

/// Makes the native window enter fullscreen.
Future<void> defaultEnterNativeFullscreen() async {
  try {
    if (Platform.isAndroid || Platform.isIOS) {
      await Future.wait([
        SystemChrome.setEnabledSystemUIMode(
          SystemUiMode.immersiveSticky,
          overlays: [],
        ),
        SystemChrome.setPreferredOrientations([
          DeviceOrientation.landscapeLeft,
          DeviceOrientation.landscapeRight,
        ]),
      ]);
    } else if (Platform.isMacOS || Platform.isWindows || Platform.isLinux) {
      // await const MethodChannel('com.alexmercerind/media_kit_video')
      //     .invokeMethod(
      //   'Utils.EnterNativeFullscreen',
      // );
      _setDesktopFullScreen(true);
    }
  } catch (exception, stacktrace) {
    debugPrint(exception.toString());
    debugPrint(stacktrace.toString());
  }
}

/// Makes the native window exit fullscreen.
Future<void> defaultExitNativeFullscreen() async {
  try {
    if (Platform.isAndroid || Platform.isIOS) {
      await Future.wait([
        SystemChrome.setEnabledSystemUIMode(
          SystemUiMode.manual,
          overlays: SystemUiOverlay.values,
        ),
        SystemChrome.setPreferredOrientations([]),
      ]);
    } else if (Platform.isMacOS || Platform.isWindows || Platform.isLinux) {
      // await const MethodChannel('com.alexmercerind/media_kit_video')
      //     .invokeMethod(
      //   'Utils.ExitNativeFullscreen',
      // );
      _setDesktopFullScreen(false);
    }
  } catch (exception, stacktrace) {
    debugPrint(exception.toString());
    debugPrint(stacktrace.toString());
  }
}

/// Puts the app's current window in or out of fullscreen on macOS, Windows
/// and Linux. Does nothing when no window is up yet.
void _setDesktopFullScreen(bool fullScreen) {
  final window = WindowManager.instance.getCurrent();
  if (window == null) {
    debugPrint('universal_video_controls: no native window to resize');
    return;
  }
  window.isFullScreen = fullScreen;
}
// --------------------------------------------------
