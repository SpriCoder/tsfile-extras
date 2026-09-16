<!--

Licensed to the Apache Software Foundation (ASF) under one
or more contributor license agreements.  See the NOTICE file
distributed with this work for additional information
regarding copyright ownership.  The ASF licenses this file
to you under the Apache License, Version 2.0 (the
"License"); you may not use this file except in compliance
with the License.  You may obtain a copy of the License at

    http://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing,
software distributed under the License is distributed on an
"AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
KIND, either express or implied.  See the License for the
specific language governing permissions and limitations
under the License.

-->

# Repository guidance

## Purpose

Apache TsFile Extras maintains integrations between TsFile and external systems.
Read `README.md`, `docs/architecture.md`, and the affected module's README before
making changes. Keep `README.md` and `README-zh.md` consistent.

## Module boundaries

- Organize integrations by external system: `sqlite/` and `duckdb/`.
- Keep module-specific code, builds, tests, examples, and guides together.
- Use the installed TsFile SDK. CMake consumers use
  `find_package(TsFile CONFIG REQUIRED)` and `TsFile::tsfile`; pkg-config uses
  `libtsfile`. Respect the integration's shared or static linkage requirements.
- Do not vendor TsFile core sources, require a sibling checkout, or introduce a
  default network fetch. A locally built SDK must be installed into a prefix.
- Do not treat every installed header as a stable public API. Document any
  dependency on internal interfaces.
- Do not add CI, root aggregate builds, dependency installers, or publication
  automation unless requested. Do not change external registry entries as
  incidental cleanup.

## Documentation

Describe the repository's purpose and the integrations' functionality directly.
Keep project descriptions free of task status, scaffolding notes, migration
checklists, and setup history. Link to source and usage guides without implying
that external code is present locally. Do not claim unverified compatibility.

Do not embed machine-specific paths or private documents in public instructions.
Use public references and configurable SDK prefixes.

## Validation

Check local links, whitespace, license headers, and ignore rules for documentation
changes. For implementation changes, use the module's documented build and test
commands and report what was actually run.

Do not commit binaries, SDK packages, secrets, or large datasets. Do not
blanket-ignore intentional `.tsfile` or database fixtures.

## License and Git

Use Apache License 2.0 headers on source, configuration, and Markdown files. Keep
`LICENSE` and `NOTICE` in their standard standalone formats and preserve
attribution for imported material.

Do not add a `Co-Authored-By` trailer. Do not commit or push unless requested.
