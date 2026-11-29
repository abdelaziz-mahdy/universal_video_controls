import 'dart:io';

import 'package:flutter/widgets.dart';
import 'package:flutter_test/flutter_test.dart';
import 'package:integration_test/integration_test.dart';
import 'package:universal_video_controls/universal_video_controls.dart';
import 'package:window_manager/window_manager.dart';

/// The desktop fullscreen helpers drive the real native window.
///
///   flutter test integration_test/native_fullscreen_test.dart -d macos
void main() {
  IntegrationTestWidgetsFlutterBinding.ensureInitialized();

  Future<bool> becomes(bool fullScreen) async {
    // macOS animates into and out of fullscreen; poll in real time.
    for (var i = 0; i < 50; i++) {
      if (WindowManager.instance.getCurrent()?.isFullScreen == fullScreen) {
        return true;
      }
      await Future<void>.delayed(const Duration(milliseconds: 100));
    }
    return false;
  }

  testWidgets('enter and exit native fullscreen', (tester) async {
    await tester.pumpWidget(const Directionality(
      textDirection: TextDirection.ltr,
      child: Center(child: Text('fullscreen test')),
    ));

    expect(WindowManager.instance.getCurrent(), isNotNull);
    expect(await becomes(false), isTrue, reason: 'starts windowed');

    await defaultEnterNativeFullscreen();
    expect(await becomes(true), isTrue, reason: 'entered fullscreen');

    await defaultExitNativeFullscreen();
    expect(await becomes(false), isTrue, reason: 'left fullscreen');
  }, skip: !(Platform.isMacOS || Platform.isWindows || Platform.isLinux));
}
