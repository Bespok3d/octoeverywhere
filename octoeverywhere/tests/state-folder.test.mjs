// The companion runs as the Klipper user, who cannot create folders at the plugin's top level:
// that folder stays root's so nobody but root can change the boot script under it. The install
// must make the launcher's state folder up front, and the daemon then hands it to that user.
import { readFileSync } from "node:fs";
import { strict as assert } from "node:assert";

const pluginRoot = new URL("..", import.meta.url);
const manifest = JSON.parse(readFileSync(new URL("manifest.json", pluginRoot), "utf8"));
const launcher = readFileSync(new URL("files/bin/octoeverywhere-run.sh", pluginRoot), "utf8");
const service = manifest.install.service.find((declared) => declared.name === "octoeverywhere");

const LAUNCHER_STATE_LINE = 'STATE="$PLUGIN/var/octoeverywhere"';
const pluginFolderArg = service.args[1];

assert.equal(service.runas, "klipper", "the service runs as the Klipper user");
assert.equal(pluginFolderArg, "$BESPOK3D_PLUGINS/octoeverywhere", "the launcher gets the plugin folder");
assert.ok(launcher.includes(LAUNCHER_STATE_LINE), "the launcher keeps its state in var/octoeverywhere");
assert.ok(
  manifest.install.dirs.includes(`${pluginFolderArg}/var/octoeverywhere`),
  "the install creates the launcher's state folder",
);
console.log("state folder: ok");
