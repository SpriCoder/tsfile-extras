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

# DuckDB integration

The TsFile extension for DuckDB lets applications query TsFile using SQL and
write query results to TsFile. It connects TsFile storage with DuckDB's query
engine without requiring applications to call the TsFile API directly.

## Features

- Read TsFile data in DuckDB SQL queries.
- Export data to TsFile with `COPY`.

## Documentation and source

See the extension repository for installation instructions, supported versions,
and SQL examples.

- [Source code and usage guide](https://github.com/TimechoLab/tsfile-duckdb)
- [DuckDB community extension registration](https://github.com/duckdb/community-extensions/blob/c5bcc1142fe43950a32ba43704aad12e1fab28e3/extensions/tsfile/description.yml)
