// The companion keeps the OctoEverywhere account secrets in its state folder. That folder is a
// data folder, so an uninstall keeps the account link, and only the service's own user may read it.
import { readFileSync } from "node:fs";
import { strict as assert } from "node:assert";

const pluginRoot = new URL("..", import.meta.url);
const manifest = JSON.parse(readFileSync(new URL("manifest.json", pluginRoot), "utf8"));
const launcher = readFileSync(new URL("files/bin/octoeverywhere-run.sh", pluginRoot), "utf8");
const service = manifest.install.service.find((declared) => declared.name === "octoeverywhere");

const DATA_FOLDER_NAME = "octoeverywhere";
const [, pluginFolderArg, stateFolderArg] = service.args;

assert.equal(service.runas, "klipper", "the service runs as the Klipper user");
assert.equal(pluginFolderArg, "$BESPOK3D_PLUGINS/octoeverywhere", "the launcher gets the plugin folder");
assert.deepEqual(manifest.install.data, [DATA_FOLDER_NAME], "the state lives in a data folder");
assert.equal(manifest.install.dirs, undefined, "no folder is declared with the old dirs key");
assert.equal(
  stateFolderArg,
  `$BESPOK3D/var/lib/${manifest.install.data[0]}`,
  "the launcher gets the data folder",
);
assert.ok(launcher.includes('STATE="$3"'), "the launcher keeps its state in the data folder");
assert.ok(launcher.includes("umask 077"), "new state files are readable only by their owner");
assert.ok(launcher.includes('chmod -R go-rwx "$STATE"'), "the state folder is closed to other users");
assert.ok(
  launcher.includes('OLD_STATE="$PLUGIN/var/octoeverywhere"'),
  "state from 0.1.2 and older is moved over",
);
console.log("state folder: ok");
