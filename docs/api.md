# 后端 API 契约

所有路径以 `/api` 开头。日期时间采用 ISO 8601 UTC，ID 为正整数。除返回 HTTP 204 的写入接口外，响应为 JSON。前端开发环境可通过 Vite 代理访问相同路径。

## 目录接口

| 请求 | 成功响应 |
| --- | --- |
| `GET /api/health` | `200`，返回 `{ "status": "ok", "database": "ok" }`。 |
| `GET /api/works` | `200`，返回 `{ items }`。首页预览按 ID 返回最多六条 `{ id, title, description }`。 |
| `GET /api/works/search` | `200`，返回 `{ items, total, page, pageSize }`。 |
| `GET /api/works/:id` | `200`，返回 `{ work }`。找不到作品返回 `404`。 |
| `GET /api/authors/:id` | `200`，返回 `{ author }`。找不到作者返回 `404`。 |

### 搜索参数和结果

| 参数 | 约定 |
| --- | --- |
| `q` | 搜索词，去掉首尾空白后最多 200 字符。空值表示浏览目录。 |
| `field` | `all`、`title`、`author` 或 `isbn`，默认 `all`。书名和作者支持大小写不敏感的部分匹配。`all` 遇到 ISBN 格式时按 ISBN 搜索，其他输入匹配书名或作者。 |
| `language` | 可选出版语言代码，如 `zh` 或 `en`。与 ISBN 一起使用时，两个条件须匹配同一个出版版本。 |
| `page` | 从 1 开始的正整数，默认 1。 |
| `pageSize` | 每页 1 至 50 条，默认 10。 |

ISBN 按 10 位或 13 位格式匹配。输入中的空白和连字符会被去掉，ISBN-10 最后一位允许 `X`。搜索结果按作品 ID 排序，同一作品只返回一次。每条结果包含 `id`、`title`、`description`、`coverPath`、`authors` 和 `matchedEditionId`。作者条目为 `{ id, name }`。命中 ISBN 时，前端可用 `matchedEditionId` 在作品详情预选版本，其他搜索的该字段为 `null`。超出最后一页时，`items` 为空且 `total` 保持匹配总数。

```json
{
  "items": [
    {
      "id": 1,
      "title": "潮汐笔记",
      "description": "一本关于海边城市、观测记录与日常生活的虚构随笔。",
      "coverPath": null,
      "authors": [{ "id": 1, "name": "林岸" }],
      "matchedEditionId": 2
    }
  ],
  "total": 1,
  "page": 1,
  "pageSize": 10
}
```

作品详情的 `work` 包含 `id`、`title`、`description`、`coverPath`、`authors`、`editions` 和 `readingStatus`。版本字段为 `{ id, isbn, publisher, publicationYear, languageCode }`。`readingStatus` 为阅读状态或 `null`。作者详情的 `author` 包含 `id`、`name`、`biography`、`works`，其中作品条目为 `{ id, title, description, coverPath }`。缺少的简介、封面或版本元数据用 `null` 表示。

## 阅读清单接口

所有读写使用服务端预置的本地演示读者。状态值为 `want_to_read`（想读）、`reading`（在读）和 `read`（已读）。

| 请求 | 行为 |
| --- | --- |
| `GET /api/reading-list?status=reading` | `200`，返回 `{ items }`。每项为 `{ work, status, updatedAt }`，按更新时间从新到旧排序，同一时间按作品 ID 排序。省略 `status` 返回全部。 |
| `PUT /api/reading-list/:workId` | `204`。首次加入时状态为 `want_to_read`，重复加入保留当前状态。作品不存在时返回 `404`。 |
| `PATCH /api/reading-list/:workId` | 发送 `Content-Type: application/json` 和 `{ "status": "reading" }`。更新成功返回 `204`，尚未加入时返回 `404`。 |
| `DELETE /api/reading-list/:workId` | `204`。移除阅读记录，重复移除也成功。 |

写入后重新请求作品详情或清单即可取到当前状态。清单里的 `work` 和作者页作品条目的结构相同。

## 错误响应

错误响应沿用 `{ "error": { "code": "…", "message": "…" } }`。前端可根据 HTTP 状态和 `error.code` 选择提示。

| HTTP | 错误码 |
| --- | --- |
| `400` | `INVALID_INPUT`，参数、状态值或 JSON 格式无效。 |
| `404` | `NOT_FOUND`、`WORK_NOT_FOUND`、`AUTHOR_NOT_FOUND` 或 `READING_ENTRY_NOT_FOUND`。 |
| `415` | `UNSUPPORTED_MEDIA_TYPE`，JSON 请求使用了不支持的字符集或编码。 |
| `500` | `INTERNAL_ERROR`，服务端处理失败。 |
| `503` | `DATABASE_UNAVAILABLE`，数据库暂时不可访问。 |

## 本地联调样例

- `GET /api/works/search?field=isbn&q=978-0-00-000002-6&language=en` 返回作品 `1`，命中版本 `2`。改成 `language=zh` 后结果为空。
- `GET /api/works/search?field=title&q=城市&page=2&pageSize=2` 返回后续一页的结果。去掉 `page` 可回到第一页。
- `GET /api/authors/1` 和 `GET /api/authors/2` 都应包含作品 `2`《城市散步手册》。
- 对作品 `1` 依次执行加入、改为 `reading`、再次加入，清单应只有一条对应记录且仍为 `reading`。最后移除即可恢复该作品的清单起始状态。

全部接口的正常和边界用例也收录在 [Postman Collection](../postman/open-library.postman_collection.json)。
