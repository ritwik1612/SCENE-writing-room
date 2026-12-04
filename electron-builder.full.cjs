'use strict';

const { existsSync } = require('node:fs');
const path = require('node:path');

const input = process.env.SCENE_FULL_DEMOS_PATH;
if (!input || !existsSync(path.join(input, 'projects.json'))) {
  throw new Error('Set SCENE_FULL_DEMOS_PATH to the private references directory containing projects.json.');
}

module.exports = {
  extends: './electron-builder.yml',
  extraResources: [{ from: path.resolve(input), to: 'full-reference-demos' }],
  nsis: { artifactName: 'SCENE-Writing-Room-Full-Scripts-Setup-${version}-win-${arch}.${ext}' }
};
