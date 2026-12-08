# Open Library 课程项目

IEMS5731AB Software Design and Development 小组作业。以 Open Library 的书目检索与阅读清单为参考，使用 Vue、Express 和 MySQL 开发课堂演示应用。功能范围、数据规则与验收场景见[需求文档](docs/requirements.md)。

前后端联调使用 [API 契约和本地示例](docs/api.md)。

Vue 和 Express 通过同一组 API 接通五个页面。首页展示 MySQL 推荐书目，搜索支持书名、作者、ISBN、语言和分页。作品详情可以切换出版版本、查看作者与加入阅读清单，清单支持筛选、更新状态和移除。

## 环境与依赖

- Node.js 22.18+（22.x）或 24.12+，以及随附的 npm
- MySQL 8.x，建议使用 8.4 LTS，并安装 `mysql` 命令行客户端
- Git

```bash
git clone https://github.com/oilvegetable/open-library-course-project.git
cd open-library-course-project
npm ci
cp backend/.env.example backend/.env
```

根目录使用 npm workspaces，统一安装前后端依赖并维护一份锁文件。

## 初始化 MySQL

启动 MySQL，以数据库管理员身份进入客户端。使用已有的本地 MySQL 管理员账号时，相应替换下面的 `root`。

```bash
mysql --user=root --password
```

将 `CHANGE_ME` 替换为本地开发密码，再执行以下 SQL。

```sql
CREATE DATABASE IF NOT EXISTS course_library CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
CREATE USER IF NOT EXISTS 'course_library'@'127.0.0.1' IDENTIFIED BY 'CHANGE_ME';
GRANT SELECT, INSERT, UPDATE, DELETE ON course_library.* TO 'course_library'@'127.0.0.1';
EXIT;
```

在仓库根目录导入表结构与书目。脚本可重复执行，保留已有记录。

```bash
mysql --user=root --password course_library < backend/sql/001_schema.sql
mysql --user=root --password course_library < backend/sql/002_demo_data.sql
mysql --user=root --password course_library < backend/sql/003_catalog_books.sql
```

在 `backend/.env` 中填写 `DB_PASSWORD`，并按本机配置调整 `DB_HOST`、`DB_PORT`、`DB_NAME` 或 `DB_USER`。本地配置由 Git 忽略，环境变量示例随仓库维护。

## 本地开发

在仓库根目录打开两个终端，各运行一条命令。

```bash
npm run dev:backend
npm run dev:frontend
```

打开 Vite 输出的网址，默认是 `http://localhost:5173`。Express 默认运行在 `http://127.0.0.1:3000`，Vite 将 `/api` 请求转发给 Express。如果改了后端端口，用对应的地址启动前端，例如 `API_PROXY_TARGET=http://127.0.0.1:3001 npm run dev:frontend`。

## 构建与演示

```bash
npm run build
npm start
```

打开 `http://127.0.0.1:3000`。Express 从同一个地址提供 Vue 页面和 API，刷新前端路由可直接进入对应页面。

演示时可搜索 `978-0-00-000002-6`，打开《潮汐笔记》的英文版本，切换为中文版本并加入阅读清单。在清单中改为「在读」，刷新页面后确认状态仍然保留。搜索「城市」可演示分页。

```bash
curl -i http://127.0.0.1:3000/api/health
curl -i http://127.0.0.1:3000/api/works
```

`/api/health` 在数据库可访问时返回 HTTP 200，连接失败时返回 HTTP 503。`/api/works` 返回最多六条推荐书目。`002_demo_data.sql` 提供十二部可重复测试的示例作品。`003_catalog_books.sql` 为首页主题书架补充十部经典作品及其本地封面。首页「近 30 天阅读概览」使用静态示例数据。

### 真实书籍封面来源

封面采用 Standard Ebooks 发布的版本封面，图片随前端构建提供。 [Standard Ebooks 公共领域说明](https://standardebooks.org/about/standard-ebooks-and-the-public-domain)

- [《傲慢与偏见》](https://standardebooks.org/ebooks/jane-austen/pride-and-prejudice) · [《爱玛》](https://standardebooks.org/ebooks/jane-austen/emma)
- [《双城记》](https://standardebooks.org/ebooks/charles-dickens/a-tale-of-two-cities) · [《艰难时世》](https://standardebooks.org/ebooks/charles-dickens/hard-times)
- [《瓦尔登湖》](https://standardebooks.org/ebooks/henry-david-thoreau/walden) · [《秘密花园》](https://standardebooks.org/ebooks/frances-hodgson-burnett/the-secret-garden)
- [《时间机器》](https://standardebooks.org/ebooks/h-g-wells/the-time-machine) · [《星际战争》](https://standardebooks.org/ebooks/h-g-wells/the-war-of-the-worlds)
- [《贝格尔号航海记》](https://standardebooks.org/ebooks/charles-darwin/the-voyage-of-the-beagle) · [《黑人的灵魂》](https://standardebooks.org/ebooks/w-e-b-du-bois/the-souls-of-black-folk)

## 后端集成测试

使用上面的初始化步骤另建一个测试数据库（例如 `course_library_test`），把读写权限授予 `backend/.env` 中的数据库账号，并导入 `001_schema.sql` 和 `002_demo_data.sql`。测试使用预置读者的阅读记录进行新增、更新与删除。

```bash
TEST_DB_NAME=course_library_test npm run test:backend
```

## Postman 接口与边界测试

将 [Open Library Postman Collection](postman/open-library.postman_collection.json) 导入 Postman，打开 Collection Runner，按默认顺序运行。新增或修改接口时，在同一 PR 更新 [API 契约](docs/api.md) 和 Collection，并核对对应的正常、边界和错误响应。

测试会新增和移除演示读者的作品 `1`。先创建独立的 `course_library_postman` 数据库并导入 `001_schema.sql` 和 `002_demo_data.sql`，再开两个终端分别启动以下实例。

```bash
HOST=127.0.0.1 PORT=13300 DB_NAME=course_library_postman npm run dev:backend
HOST=127.0.0.1 PORT=13302 DB_PORT=33317 DB_NAME=course_library_postman npm run dev:backend
```

第一个实例连接测试库，对应 `baseUrl`。第二个实例连接未监听的 MySQL 端口，对应 `unavailableBaseUrl`，用来验证 HTTP 503。如果本机端口不同，同步调整 Collection 变量。也可以从命令行运行同一套用例。

```bash
npx --yes newman@6 run postman/open-library.postman_collection.json
```

## 目录与协作

| 位置 | 内容 |
| --- | --- |
| `frontend/src/` | Vue 页面、路由、样式与 API 请求 |
| `backend/src/` | Express 服务、API 路由与 MySQL 连接池 |
| `backend/sql/` | 表结构和演示数据 |
| `docs/requirements.md` | 页面需求、数据库规则和验收场景 |
| `docs/api.md` | API 路径、响应格式与本地联调样例 |

组员可从 `main` 创建功能分支，通过 Pull Request 合并。涉及数据结构时，把 SQL 变更与使用该结构的功能一并提交。

课程提交时，将源码整理为 `groupX/`，保留 `frontend/` 与 `backend/`，将 `X` 换成组号后打包为 `groupX.zip`。报告和签字回执作为两个独立的 PDF 上传。

参考 [Vue 快速开始](https://vuejs.org/guide/quick-start.html) · [Express 静态文件](https://expressjs.com/en/5x/starter/static-files/) · [MySQL2 连接池](https://sidorares.github.io/node-mysql2/docs/examples/connections/create-pool)
