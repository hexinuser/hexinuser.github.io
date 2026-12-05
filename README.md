# 何鑫学术主页：内容与左侧菜单维护说明

正文使用 Markdown，左侧菜单集中放在一个文件里。生成的网页保留原有的蓝色标题、灰色侧栏、个人照片和页面地址，并适配手机。

## 最常用的文件

| 想修改什么 | 编辑哪个文件 |
| --- | --- |
| 简介、研究方向、联系方式 | `content/index.md` |
| 论文列表 | `content/Publications.md` |
| 项目专页 | `content/Grants.md` |
| 左侧选项名称、顺序、链接、分组 | `content/MENU` |
| 报告页面（菜单中暂未启用） | `content/Talks.md` |
| 更换照片 | `assets/self.png` |
| PDF 等附件 | 放入 `assets/files/`，正文链接写成 `files/文件名.pdf` |
| 新页面示例 | `content/templates/Page.md.example` |

`docs/` 是自动生成的网页。启用自动发布后，在 GitHub 中修改 `content/` 的文件并提交即可，不需要手动编辑 HTML，也不需要在自己电脑上安装开发软件。

## 第一次放回 GitHub

1. 解压压缩包，将项目文件夹里面的内容复制到原仓库的根目录。不要把整个外层文件夹再套进仓库里。可以用 GitHub Desktop 提交文件；网页上传时，确保 `.github/workflows/pages.yml` 也已上传。
2. 新版的 `content/`、`assets/`、`scripts/`、`templates/` 和 `.github/` 必须放在仓库根目录，`docs/` 也在同一层。原来的 `jemdoc` 等旧文件可以保留，但新版不再读取它们。
3. 在仓库 **Settings → Pages → Build and deployment → Source** 中选择 **GitHub Actions**。这一步只需做一次。
4. 在 **Actions** 页找到 **Build and publish homepage**，点击 **Run workflow**，选择仓库默认分支（通常是 `master`），运行一次。如果刚上传时的自动任务失败，在完成上一步后重新运行即可。
5. 任务成功后，访问原来的 `https://hexinuser.github.io/index.html` 和 `https://hexinuser.github.io/Publications.html`。

之后在默认分支提交内容或菜单改动，就会自动重新生成并发布。其他分支的提交不会触发正式发布；如果在其他分支编辑，合并到默认分支后才会更新网站。部署所需权限由 GitHub 自带的短期令牌提供，无需填写密码或个人访问令牌。

当前交付的是修改后的文件包，还没有替你上传到 GitHub 或更新线上主页。

## 日常修改正文

在 GitHub 里打开对应的 `.md` 文件，点击铅笔按钮，修改后点击 **Commit changes**。

```markdown
# 页面标题

## 二级标题

- 第一条内容。
- 第二条内容。

**加粗文字**，*斜体文字*，[链接文字](https://example.com/)。
```

每个页面第一行写 `# 页面标题`；不要删除这一行。段落之间空一行，列表以 `- ` 开头。需要手动换行时，在行尾保留两个空格。

新增论文时，直接复制一条现有记录，修改作者、标题、期刊和年份。例如：

```markdown
### 2027

- **X. He**, 合作者. 论文标题. *期刊名称*, 卷号: 页码或文章号, 2027. [DOI](https://doi.org/实际DOI).
```

预印本放在 `## Preprints` 下面；正式发表后，将原记录移至 `## Journal Papers` 对应年份下，补齐期刊信息，原 arXiv 链接可以继续保留。

## 后续增加左侧选项：以 Teaching 为例

**第一步：创建页面。** 在 GitHub 的 `content/` 文件夹中选择 **Add file → Create new file**，文件名填写 `Teaching.md`，内容例如：

```markdown
# Teaching

## Courses

- 课程名称，授课学期。

## Materials

- [课程资料](https://example.com/)
```

提交保存。也可以复制 `content/templates/Page.md.example` 的内容，创建自己的 `.md` 页面。

**第二步：在统一菜单里增加入口。** 编辑 `content/MENU`，在需要的位置添加：

```text
Teaching
    Courses [Teaching.html]
```

提交后，所有页面左侧都会出现 **Teaching → Courses**。`Teaching` 是分组名称，`Courses` 是显示名称，`Teaching.html` 对应 `content/Teaching.md`。文件名大小写必须一致。

如果希望直接放进现有 Research 分组，写成：

```text
Research
    Publications [Publications.html]
    Grants [Grants.html]
    Teaching [Teaching.html]
```

分组名称顶格写，选项行前面用四个空格缩进。先创建页面再添加菜单，可避免新页面尚不存在时构建失败。

## 修改、隐藏和排列左侧菜单

- **改名字：** 修改方括号前的文字，例如 `Publications` 改成 `论文发表`，页面地址可以保持不变。
- **调整顺序：** 上下移动选项整行，或者移动整个分组。
- **暂时隐藏：** 在整行开头加 `#`；不会删除页面内容。
- **启用 Talks：** 先填写 `content/Talks.md`，再删除 `MENU` 中 `#    Talks [Talks.html]` 最前面的 `#`，保留后面的缩进。
- **增加外部入口：** 使用 `Google Scholar [https://scholar.google.com/citations?user=TAvM2KMAAAAJ]`，并放在某个分组下、保留缩进。
- **增加中文栏目：** 显示名称可以用中文；文件名建议使用英文字母、数字、连字符或下划线。

菜单示例：

```text
Homepage
    Home [index.html]

Research
    Publications [Publications.html]
    Grants [Grants.html]
    Talks [Talks.html]

Teaching
    Courses [Teaching.html]

More
    Google Scholar [https://scholar.google.com/citations?user=TAvM2KMAAAAJ]
```

以上是示例；实际 `MENU` 默认启用 Home、Publications、Grants。Talks 尚未填写，暂不在左侧显示。

## 本地预览（可选）

如果电脑已安装 Node.js 20 或以上版本，在项目根目录运行：

```bash
node scripts/build.mjs
```

随后双击打开 `docs/index.html` 即可。所有菜单都是静态链接，本地直接打开也能切换页面；公式的 MathJax 排版需要网络。构建不需要 `npm install`，Markdown 解析器已随项目附带。

如果暂时不启用 GitHub Actions，也可以本地生成后，将 `docs/` 中的网页提交到原仓库，并继续使用原有分支发布方式。但这种方式每次都需手动生成，不适合只想在网页上改文字的日常维护。

## 更新没有出现时

打开仓库 **Actions**，查看最新任务是否完成。若报错指出找不到某个页面，检查 `MENU` 中的链接是否与 `content/` 中的文件名对应，特别是大小写。若报错找不到附件，把附件放入 `assets/` 并检查链接。

构建会在生成前检查站内页面、菜单和附件链接。出错时任务不会继续发布，线上保留最近一次成功的版本。

论文补充范围、去重与年份调整见 `PUBLICATION_UPDATES.md`。旧的 jemdoc 源文件保存在 `legacy/`，仅用于对照。

发布流程参考：[GitHub Pages 自定义工作流](https://docs.github.com/en/pages/getting-started-with-github-pages/using-custom-workflows-with-github-pages)。

## 本次检查

已实际生成四个页面，检查原有 18 篇论文均被保留（已发表版本合并），并确认合并后 29 篇论文的分类与数量。已验证新增页面和菜单会同步到所有页面，菜单或附件链接有误时会停止生成，删除页面后不会留下旧输出；GitHub Actions 配置已通过语法及路径检查。

当前环境的浏览器预览服务不可用，尚未进行浏览器视觉验收；GitHub 上的发布流程需在你上传文件并启用 GitHub Actions 后运行验证。
