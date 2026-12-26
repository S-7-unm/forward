# CatPaw Forward Widgets (Auto-Sync)

自动从上游 Rex 合集解析、校验并转换为 Forward 可导入的模块与精简合集文件（`catpaw-all2.fwd`），通过 GitHub Actions 每 24 小时检测一次更新并自动提交。

## 订阅链接

```text
https://raw.githubusercontent.com/S-7-unm/forward/main/widgets/catpaw-all2.fwd
```

## 目录结构

- `widgets/catpaw-all2.fwd` — 官方精简 7 字段格式合集（顶层仅 `title / description / icon / widgets`，每条仅 `id / title / description / requiredVersion / version / author / url`）
- `widgets/catpaw-*.js` — 解密并校验后的模块 JS（统一连字符英文文件名，按 `WidgetMetadata.id` 去重）
- `scripts/sync.py` — 增量检测、解密、语法检查（`node --check`）、通用配置 token 存储安全检查、生成 `.fwd`
- `state.json` — 记录各模块版本、上游 URL 与文件 SHA-256，未变化模块自动跳过解密
- `config.json` — 上游地址、解密接口、文件名映射与顺序配置
- `.github/workflows/sync-catpaw.yml` — 每天北京时间 12:00（UTC 04:00）自动检测并提交，支持手动触发（可选 `force`）

## 安全校验机制

- 任一模块解密失败、残留 `REXENC` 或 `node --check` 报错时，**直接中止且不覆盖**现有 `widgets/` 与 `catpaw-all2.fwd`。
- 对 `catpaw-drive-accounts.js` 额外检查 `catpaw.drive-accounts.v1` 与 `schemaVersion:1` 标识是否仍存在，避免上游结构变化导致网盘 Token 失效。
- 按 `WidgetMetadata.id` 去重，避免重复 ID 导致 Forward 无法导入。

## 本地运行

```bash
# 只读检测上游是否有更新
python3 scripts/sync.py --check-only

# 正常增量同步
python3 scripts/sync.py

# 强制全部重新解析
python3 scripts/sync.py --force
```

## 说明与风险提示

- 解密步骤依赖第三方公开接口 `https://rex-decrypt.jsforbaby.workers.dev/decrypt`；若该接口临时失效或限流，本次任务会安全中止并保留上一版可用文件。
- 如果 `raw.githubusercontent.com` 在你的网络环境下访问不稳定，可将 `config.json` 的 `raw_base_url` 改为你自己的反代/托管地址。
