//
//  Generated file. Do not edit.
//

// clang-format off

#include "generated_plugin_registrant.h"

#include <screen_brightness_windows/screen_brightness_windows_plugin_c_api.h>
#include <volume_controller/volume_controller_plugin_c_api.h>
#include <universal_video_controls/universal_video_controls_plugin_c_api.h>

void RegisterPlugins(flutter::PluginRegistry* registry) {
  ScreenBrightnessWindowsPluginCApiRegisterWithRegistrar(
      registry->GetRegistrarForPlugin("ScreenBrightnessWindowsPluginCApi"));
  VolumeControllerPluginCApiRegisterWithRegistrar(
      registry->GetRegistrarForPlugin("VolumeControllerPluginCApi"));
  UniversalVideoControlsPluginCApiRegisterWithRegistrar(
      registry->GetRegistrarForPlugin("UniversalVideoControlsPluginCApi"));
}
