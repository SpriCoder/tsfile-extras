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

# Apache TsFile MCP Server (`tsfile-mcp`)

[English](README.md)

`tsfile-mcp` 是面向 [Apache TsFile](https://github.com/apache/tsfile) 的只读
Model Context Protocol (MCP) 服务端，便于 AI Agent 与支持 MCP 的客户端（Claude
Desktop、Cursor、Antigravity 等）安全探索与查询 TsFile 数据集。

所有 TsFile 解析、远程 Range Read（`s3://`、`oss://`、`http(s)://`）、多文件
Footer 裁剪、TAG/FIELD 过滤下推、存储布局分析及 Apache Arrow IPC 流编码均直接
委托给已安装的 `tsfile-cli` 原生二进制执行，`tsfile-mcp` 不重复实现任何存储或
编解码逻辑。

## 核心特性

- **10 个只读 MCP 工具**（全部标注 `readOnlyHint=true`、`destructiveHint=false`、
  `idempotentHint=true`）：
  - `tsfile_discover`：基于 Footer 的多文件/目录/Glob/远程 URI 发现（体积、模型、
    表或设备列表、时间范围）
  - `tsfile_meta`、`tsfile_ls`、`tsfile_schema`、`tsfile_stats`、`tsfile_count`、
    `tsfile_analyze`、`tsfile_preview`
  - `tsfile_query`：带时间范围、TAG 与 FIELD 过滤下推的有界行查询
  - `tsfile_sql` *（可选 `[sql]` 依赖）*：通过 `tsfile-cli -f arrow-stream` 将
    列式数据零落盘流式送入沙箱化内存 DuckDB（禁用外部文件与网络访问），在本地完成
    聚合与降采样
- **Resources 与 Prompts**：提供 `tsfile://index`、`tsfile://{path}` 资源，以及
  `explore_dataset`、`diagnose_anomalies`、`analyze_storage_efficiency` 三个内置
  分析模板。
- **安全与体积护栏**：
  - `--root` 规范路径沙箱，阻止 `../` 越权与符号链接逃逸（含 Glob 展开二次校验）
  - 默认禁用远程 URI，需显式传入 `--allow-remote` 才放行
  - 子进程严格使用 `shell=False`
  - 内置 `--max-rows`（默认 200）与 `--max-bytes`（默认 256 KiB）响应截断保护
- **进程内 LRU 缓存**：基于 `(st_dev, st_ino, st_size, st_mtime_ns, st_ctime_ns)`
  文件指纹缓存元数据与 PyArrow Table；也可通过 `--no-cache` 完全关闭两级缓存。
- **双传输模式**：支持 `stdio`（默认）与 `streamable-http`。

## 前置条件

- Python `>= 3.10`
- `mcp >= 1.9.4`（兼容 MCP SDK 1.x `FastMCP` 与 2.x `MCPServer`）
- 已安装并在 `PATH` 中可用的 `tsfile-cli` 二进制（或通过 `--tsfile-cli` /
  `TSFILE_CLI_BIN` 指定路径）。
  - 完整工具集依赖以下 `tsfile-cli` 能力（由配套 PR
    [`apache/tsfile#1293`](https://github.com/apache/tsfile/pull/1293) 引入，
    正式发布后将标注首个兼容版本号）：
    - `meta -r`（单文件、目录、Glob 与远程 URI 一致的 Footer 元数据发现）
    - `preview`、`analyze`、`--field-filter`
    - `-f arrow-stream`（含全文件被裁剪时输出 schema-only Arrow IPC 流）
    - 远程 Range Read（`s3://`、`oss://`、`http(s)://`，需带 libcurl/S3 编译）
  - 启动时会检查 `tsfile-cli --version` 与 `tsfile-cli --help`，若检测到缺失能力
    会在 `stderr` 输出提示。

## 安装与运行

```bash
# 基础安装
pip install ./mcp

# 启用可选的只读 DuckDB SQL 聚合能力（tsfile_sql）
pip install "./mcp[sql]"
```

或通过 `uv` 直接运行：

```bash
uv run --directory mcp --extra sql tsfile-mcp --root /path/to/tsfiles
```

### MCP 客户端配置（`stdio`）

```json
{
  "mcpServers": {
    "tsfile": {
      "command": "tsfile-mcp",
      "args": [
        "--root", "/path/to/tsfile-data",
        "--max-rows", "200",
        "--max-bytes", "262144"
      ],
      "env": {
        "TSFILE_CLI_BIN": "/path/to/tsfile-cli"
      }
    }
  }
}
```

## 运行测试

```bash
cd mcp
TSFILE_CLI_BIN=/path/to/tsfile-cli uv run --extra dev pytest -v
```

## 限制说明

- 仅提供只读探索与查询能力，不包含写入或修复操作。
- **峰值内存与增量 Arrow 流式读取（`tsfile_sql`）**：`tsfile_sql` 从 `tsfile-cli`
  stdout 逐批增量解码 Arrow RecordBatch，并在累计 Arrow 缓冲区超过 `--cache-mb`
  （默认 256 MiB）时提前中止，避免在 Python 内存中双倍缓冲原始流。查询大规模数据集
  时建议先通过 `start`/`end`、`measurements` 和下推条件缩小范围。
- **精确数值与二进制序列化（`tsfile_sql`）**：
  - DuckDB 返回的 `DECIMAL` 值以精确十进制字符串形式输出（如 `"9007199254740993"`），
    避免转换为 IEEE-754 `float` 造成精度丢失；非有限值（`NaN`、`Infinity`）序列化
    为 JSON `null`。
  - 二进制 / `BLOB` 值以 `0x` 前缀的小写十六进制字符串输出（如 `"0xff"`、`"0xfe"`），
    与 `tsfile-cli` 保持一致。
- **响应体积上限（`--max-bytes`）**：要求 `--max-bytes >= 256`（默认 `262144`），
  保证截断回退信封的最终 UTF-8 字节数严格不超过上限。
- **本地缓存失效策略**：本地文件指纹包含 `(st_dev, st_ino, st_size, st_mtime_ns, st_ctime_ns)`，
  在 POSIX 文件系统上可识别原子替换与保留 `mtime` 的覆盖（如 `cp -p` /
  `shutil.copy2`）。若运行在 `ctime` 不随原地覆写推进的平台或文件系统上，可传入
  `--no-cache` 禁用缓存。
- 远程 `s3://` / `oss://` / `http(s)://` 能力依赖启用 S3/libcurl 编译的
  `tsfile-cli`。
