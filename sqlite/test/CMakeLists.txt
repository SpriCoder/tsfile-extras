#[[
Licensed to the Apache Software Foundation (ASF) under one
or more contributor license agreements.  See the NOTICE file
distributed with this work for additional information
regarding copyright ownership.  The ASF licenses this file
to you under the Apache License, Version 2.0 (the
"License"); you may not use this file except in compliance
with the License.  You may obtain a copy of the License at

    https://www.apache.org/licenses/LICENSE-2.0

Unless required by applicable law or agreed to in writing,
software distributed under the License is distributed on an
"AS IS" BASIS, WITHOUT WARRANTIES OR CONDITIONS OF ANY
KIND, either express or implied.  See the License for the
specific language governing permissions and limitations
under the License.
]]

find_package(GTest REQUIRED)

add_executable(tsfile_sqlite_test tsfile_sqlite_test.cc)
target_include_directories(tsfile_sqlite_test PRIVATE ${SQLite3_INCLUDE_DIRS})
target_link_libraries(tsfile_sqlite_test
        GTest::gtest_main
        TsFile::tsfile
        ${SQLite3_LIBRARIES})
add_dependencies(tsfile_sqlite_test tsfile_sqlite)
target_compile_definitions(tsfile_sqlite_test PRIVATE
        TSFILE_SQLITE_EXTENSION_PATH="$<TARGET_FILE:tsfile_sqlite>"
        TSFILE_SQLITE_TEST_DIR="${CMAKE_CURRENT_SOURCE_DIR}")

add_test(NAME tsfile_sqlite_test COMMAND tsfile_sqlite_test)
if (APPLE)
    set_tests_properties(tsfile_sqlite_test PROPERTIES
            ENVIRONMENT "DYLD_LIBRARY_PATH=$<TARGET_FILE_DIR:TsFile::tsfile>")
else ()
    set_tests_properties(tsfile_sqlite_test PROPERTIES
            ENVIRONMENT "LD_LIBRARY_PATH=$<TARGET_FILE_DIR:TsFile::tsfile>")
endif ()
