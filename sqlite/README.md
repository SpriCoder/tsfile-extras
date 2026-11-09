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

# SQLite integration

The SQLite integration combines SQLite's transactional storage with TsFile's
compression for historical time-series data. Applications read and write through
a logical table: mutable data stays in SQLite, while sealed data is stored in
TsFile and remains queryable through the same table.

## Features

- Create a writable table with a declared schema, or initialize one from an
  existing TsFile.
- Seal data into TsFile through SQL. Sealed rows remain readable but cannot be
  updated or deleted.
- Query an existing TsFile as a read-only table.
- Export a table to an independent TsFile, including its hot data.

## Build

The extension is a SQLite loadable module that links against an installed TsFile
SDK. See [consuming the TsFile SDK](../docs/dependencies.md) for SDK
configuration. Build from this directory:

```bash
cmake -S . -B build \
  -DTsFile_DIR=/path/to/tsfile-sdk/lib/cmake/TsFile \
  -DSQLite3_INCLUDE_DIR=... -DSQLite3_LIBRARY=...
cmake --build build
```

The automated tests additionally require GoogleTest. See
[Building and testing](TESTING.md).

## Documentation

- [English user guide](USER_GUIDE_EN.md)
- [中文使用手册](USER_GUIDE.md)
- [Technical report (English)](TECHNICAL_GUIDE_EN.md) ·
  [中文技术报告](TECHNICAL_GUIDE.md)
- [Building and testing](TESTING.md)
- [Mailing-list discussion](https://lists.apache.org/thread/62oqkfo2nmojhrhfnrb1rhhwn4vcykw6)

## Internal interfaces

The extension reports TsFile errors through the `common::ErrorCode` enumeration
declared in the SDK's compatibility header closure (`utils/errno_define.h`).
That enumeration is an implementation-level interface, not a stable public API;
see the [public-header definition](../docs/dependencies.md).
