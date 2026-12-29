const fs = require("fs");
const path = require("path");
const { withDangerousMod } = require("@expo/config-plugins");

/**
 * Ensures expo-modules-worklets defines WORKLETS_STABLE_API_TARGET for
 * react-native-worklets >= 0.15.0 during EAS Android prebuild.
 */
module.exports = function withWorkletsApiTarget(config) {
  return withDangerousMod(config, [
    "android",
    async (modConfig) => {
      const workletsCmake = path.join(
        modConfig.modRequest.projectRoot,
        "node_modules",
        "expo-modules-core",
        "android",
        "cmake",
        "worklets.cmake"
      );

      if (fs.existsSync(workletsCmake)) {
        const content = fs.readFileSync(workletsCmake, "utf8");
        if (!content.includes("WORKLETS_STABLE_API_TARGET")) {
          const addition =
            '\ntarget_compile_definitions(\n  expo-modules-worklets\n  PRIVATE\n  "WORKLETS_STABLE_API_TARGET=\\"0.15.0\\""\n)\n';
          fs.writeFileSync(workletsCmake, content + addition, "utf8");
        }
      }
      return modConfig;
    },
  ]);
};
