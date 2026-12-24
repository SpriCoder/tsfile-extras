/*
 * Licensed to the Apache Software Foundation (ASF) under one
 * or more contributor license agreements.  See the NOTICE file
 * distributed with this work for additional information
 * regarding copyright ownership.  The ASF licenses this file
 * to you under the Apache License, Version 2.0 (the
 * License); you may not use this file except in compliance
 * with the License.  You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing,
 * software distributed under the License is distributed on an
 * "AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
 * KIND, either express or implied.  See the License for the
 * specific language governing permissions and limitations
 * under the License.
 */

'use strict';

const fs = require('node:fs');
const { execFileSync } = require('node:child_process');
const { initWasm, Resvg } = require('@resvg/resvg-wasm');
const { createVSIX } = require('@vscode/vsce');
const { icon, name, version } = require('../package.json');
const target = process.platform + '-' + process.arch;
const packagePath = 'dist/' + name + '-' + target + '-' + version + '.vsix';
const bin = 'runtime/bin/tsfile-cli' + (process.platform === 'win32' ? '.exe' : '');
execFileSync(bin, ['--version'], { stdio: 'inherit' });
const { executable } = require('../src/native');
fs.accessSync(executable('tsfile-viewer'), fs.constants.X_OK);
fs.accessSync('web/vendor/echarts.min.js');
fs.mkdirSync('dist', { recursive: true });

async function packageExtension() {
  // VS Code requires a raster icon. Render the same source on every build host.
  await initWasm(fs.readFileSync(require.resolve('@resvg/resvg-wasm/index_bg.wasm')));
  const logo = new Resvg(fs.readFileSync('resources/tsfile.svg'));
  fs.writeFileSync(icon, logo.render().asPng());
  await createVSIX({ target, packagePath, dependencies: false, skipLicense: false });
  console.log(packagePath);
}

packageExtension().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
