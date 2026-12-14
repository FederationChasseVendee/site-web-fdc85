import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import test from "node:test";

const source = "/ancienne-page/";
const expected = "301 https://beta.chasse85.fr/mes-demarches/passer-mon-permis/";

function check(actual) {
  return spawnSync(process.execPath, [".github/deploy/check-redirect.mjs", source, expected, actual], {
    encoding: "utf8",
  });
}

test("le port HTTPS par défaut ne change pas la destination", () => {
  for (const actual of [
    expected,
    "301 https://beta.chasse85.fr:443/mes-demarches/passer-mon-permis/",
  ]) {
    assert.equal(check(actual).status, 0, actual);
  }
});

test("un code ou une destination différente fait échouer le contrôle", () => {
  for (const actual of [
    "302 https://beta.chasse85.fr/mes-demarches/passer-mon-permis/",
    "301 https://beta.chasse85.fr:444/mes-demarches/passer-mon-permis/",
    "301 http://beta.chasse85.fr/mes-demarches/passer-mon-permis/",
    "301 https://autre.chasse85.fr/mes-demarches/passer-mon-permis/",
    "301 https://beta.chasse85.fr/mes-demarches/",
    "301 https://beta.chasse85.fr/mes-demarches/passer-mon-permis/?autre=1",
    "200 ",
    "301 invalide",
  ]) {
    const result = check(actual);
    assert.equal(result.status, 1, actual);
    assert.match(result.stderr, /Unexpected redirect/);
  }
});
