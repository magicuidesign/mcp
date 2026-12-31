# Changelog

## [3.2.0](https://github.com/magicuidesign/mcp/compare/v3.1.0...v3.2.0) (2026-12-31)


### Features

* search components by use case and example metadata ([#51](https://github.com/magicuidesign/mcp/issues/51)) ([f9fde45](https://github.com/magicuidesign/mcp/commit/f9fde4533c174d2e2e2fdd80de389810934962d1))

## [3.1.0](https://github.com/magicuidesign/mcp/compare/v3.0.0...v3.1.0) (2026-12-30)


### Features

* include registry CSS and variables with item source ([#49](https://github.com/magicuidesign/mcp/issues/49)) ([b85a913](https://github.com/magicuidesign/mcp/commit/b85a913f90e6aad64e843919b102e5911a533871))
* limit component examples to two by default and report totalExamples ([#46](https://github.com/magicuidesign/mcp/issues/46)) ([b4ac64d](https://github.com/magicuidesign/mcp/commit/b4ac64d3685e5e4ad0ff02c458eb3d6fe76a37af))


### Bug Fixes

* keep the cached catalog when registry.json has no valid items ([#43](https://github.com/magicuidesign/mcp/issues/43)) ([8e523d6](https://github.com/magicuidesign/mcp/commit/8e523d69ffd241e82d57c8719a33bed60bb6a8e7))
* preserve cached registry items on partial refresh failures ([#45](https://github.com/magicuidesign/mcp/issues/45)) ([c020069](https://github.com/magicuidesign/mcp/commit/c0200699d489b35724c9b86ef549abda01d2e576))
* reject unknown MCP tool arguments ([#47](https://github.com/magicuidesign/mcp/issues/47)) ([0da3132](https://github.com/magicuidesign/mcp/commit/0da3132f4bf319c1a48971a603a201e537489c11))


### Performance Improvements

* fetch registry item source and examples in parallel ([#48](https://github.com/magicuidesign/mcp/issues/48)) ([5829714](https://github.com/magicuidesign/mcp/commit/582971482ec303f4df74f1c5a3d9ed11adfd89a7))

## [3.0.0](https://github.com/magicuidesign/mcp/compare/v2.1.1...v3.0.0) (2026-12-23)


### ⚠ BREAKING CHANGES

* the searchRegistryItems tool is removed. listRegistryItems no longer accepts query, defaults kind to component, returns every matching item unless limit is set, and returns only name and description per item. getRegistryItem is unchanged.

### Features

* remove searchRegistryItems and return all components from listRegistryItems ([#26](https://github.com/magicuidesign/mcp/issues/26)) ([94b0d4c](https://github.com/magicuidesign/mcp/commit/94b0d4c5260530ae65cf1e9666cec8cb0d97526b))


### Bug Fixes

* declare Node engines and switch to nodenext resolution ([#33](https://github.com/magicuidesign/mcp/issues/33)) ([97a48fa](https://github.com/magicuidesign/mcp/commit/97a48faefbd92ab8d17579d0d26ff18dba0be7f6))
* **registry:** keep server.json versions in sync with npm releases ([#41](https://github.com/magicuidesign/mcp/issues/41)) ([461be7b](https://github.com/magicuidesign/mcp/commit/461be7b2f7ce1904a9f10d6fb48de1e0ee5b10bf))
* stop stating the component import path as a fact ([#29](https://github.com/magicuidesign/mcp/issues/29)) ([931ce8b](https://github.com/magicuidesign/mcp/commit/931ce8bb86e070e1d8743d29f5054f12faff4b41))


### Performance Improvements

* return compact JSON from tools ([#30](https://github.com/magicuidesign/mcp/issues/30)) ([cdaece0](https://github.com/magicuidesign/mcp/commit/cdaece0fb0ca49cbe61a35ba987497bb73a34a88))

## [2.1.1](https://github.com/magicuidesign/mcp/compare/v2.1.0...v2.1.1) (2026-11-17)


### Bug Fixes

* accept the item name forms the server emits in getRegistryItem ([#27](https://github.com/magicuidesign/mcp/issues/27)) ([cc2adce](https://github.com/magicuidesign/mcp/commit/cc2adcea4ccf8dcbd9c7956fc9acc5b92db210cd))
* report the package version in serverInfo ([#22](https://github.com/magicuidesign/mcp/issues/22)) ([d6e25a8](https://github.com/magicuidesign/mcp/commit/d6e25a8d4d6da34096ce89deeb9607b350d50ab8))
* stop guessing the component import name and separate the notice from source ([#24](https://github.com/magicuidesign/mcp/issues/24)) ([1b6c79e](https://github.com/magicuidesign/mcp/commit/1b6c79efb41a8b749841699ff538d01ffc933705))


### Performance Improvements

* fetch registry items from the .json URL to skip the 308 redirect ([#25](https://github.com/magicuidesign/mcp/issues/25)) ([6196eed](https://github.com/magicuidesign/mcp/commit/6196eed7b6d37befa3f154ccadaf3c6bcb44d62d))

## 2.1.0 (2026-11-02)

### Bug Fixes

* harden registry tools and bump MCP SDK to 1.32.2 ([#15](https://github.com/magicuidesign/mcp/pull/15)) ([7c7a21b](https://github.com/magicuidesign/mcp/commit/7c7a21b605a624ab0767942e8215a712e6d911e2))

### Refactors

* enhance code and types ([#14](https://github.com/magicuidesign/mcp/pull/14)) ([6f71f4b](https://github.com/magicuidesign/mcp/commit/6f71f4b204cee525a33b2bcf713ddf2132287877))

## 2.0.0 (2026-03-09)

### Features

* add generic registry MCP tools alongside category tools ([#10](https://github.com/Yeom-JinHo/magicui-mcp/issues/10)) ([2ade907](https://github.com/Yeom-JinHo/magicui-mcp/commit/2ade907d28f8fd7dca10b0b1b15f3f6faa271d42))

### Refactors

* remove hardcoded category layer from the MCP server ([#11](https://github.com/Yeom-JinHo/magicui-mcp/issues/11)) ([d5713f0](https://github.com/Yeom-JinHo/magicui-mcp/commit/d5713f01009785d0ff72310baff04c8c4cec0b61))
