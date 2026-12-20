import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { chromium } from 'playwright';
import { mkdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const bundle = await build({
    stdin: { resolveDir: process.cwd(), contents: [
        'export { ArticleRenderer } from "./src/core/render/article-renderer";',
        'export { themeToCSS } from "./src/core/theme/theme-types";',
        'export { builtinStructuredThemes } from "./src/core/theme/builtin-themes";',
        'export { SAMPLE_ARTICLE_MARKDOWN } from "./src/core/render/sample-article";',
        'export { metrics } from "./tests/browser-host.mjs";',
        'export * from "./src/core/transform/math-formula";',
        'export { transformMermaid } from "./src/core/transform/mermaid-transformer";',
        'export { PublishService } from "./src/features/publish/publish-service";',
        'export { ClipboardExporter } from "./src/core/output/clipboard-exporter";',
        'export { ThemeEditorModal } from "./src/features/theme-editor/theme-editor-modal";',
        'export { ThemeManager } from "./src/core/theme/theme-service";',
        'export { SettingsManager } from "./src/features/settings/settings";',
        'export { TFile, sanitizeHTMLToDom } from "obsidian";',
        'export { prepareImageForWechat } from "./src/core/output/image-output";',
        'export { svgToDataUrl } from "./src/core/transform/svg-image";',
    ].join('\n') },
    bundle: true, platform: 'browser', format: 'iife', globalName: 'RenderTest', write: false,
    loader: { '.css': 'text', '.md': 'text', '.jpg': 'dataurl' },
    plugins: [{ name: 'obsidian-host', setup(builder) {
        builder.onResolve({ filter: /^obsidian$/ }, () => ({ path: resolve('tests/browser-host.mjs') }));
    } }],
});
const browser = await chromium.launch({ headless: true, channel: process.env.PLAYWRIGHT_CHANNEL || 'chrome' });
const page = await browser.newPage({ viewport: { width: 1550, height: 1000 } });
const errors = [];
page.on('pageerror', error => { errors.push(error.message); console.error(error.message); });
await page.route(/^https?:/, route => route.abort());
try {
    await page.route('http://localhost/', route => route.fulfill({ contentType:'text/html', body:'<div id="preview" style="width:750px"></div><iframe id="export" style="width:750px;height:850px"></iframe>' }));
    await page.goto('http://localhost/');
    await page.addStyleTag({ content: await readFile('styles.css', 'utf8') + '\nh4,h5,h6{color:magenta!important;margin-top:99px!important;}body{display:flex;gap:12px;font-family:Arial;}' });
    await page.addScriptTag({ content: bundle.outputFiles[0].text });
    const themes = await page.evaluate(() => RenderTest.builtinStructuredThemes.map(theme => theme.id));
    const editorialIds = ['ink','bamboo','sky','cinnabar'];
    assert.deepEqual(themes, ['default','wechat-classic','minimal',...editorialIds]);
    for (const id of themes) {
        const result = await page.evaluate(async id => {
            const theme = RenderTest.builtinStructuredThemes.find(theme => theme.id === id);
            const request = { app: {}, markdown: RenderTest.SAMPLE_ARTICLE_MARKDOWN, themeCss: RenderTest.themeToCSS(theme) };
            const article = await RenderTest.ArticleRenderer.render(request);
            const preview = document.querySelector('#preview');
            RenderTest.ArticleRenderer.mount(preview, article);
            const exported = await RenderTest.ArticleRenderer.renderHtml(request);
            const doc = document.querySelector('iframe').contentDocument;
            doc.body.replaceChildren(article.element.cloneNode(true));
            doc.body.style.margin = '0';
            const properties = ['color', 'backgroundColor', 'fontSize', 'fontStyle', 'lineHeight', 'borderBottomColor', 'borderBottomWidth', 'borderLeftWidth', 'paddingLeft', 'marginTop', 'whiteSpace', 'display', 'boxShadow'];
            const inspect = root => ['h1','h2','h3','h4','h5','h6','p','blockquote','.otw-list-item','.otw-code-block','.otw-code-header','.otw-code-dot','.otw-code-body','th','td'].map(selector => {
                const el = root.querySelector(selector);
                if (!el) return null;
                const style = el.ownerDocument.defaultView.getComputedStyle(el);
                return [selector, ...properties.map(key => style[key])];
            });
            return {
                sameHtml: article.html === exported,
                articleBackground: article.element.style.backgroundColor,
                preview: inspect(preview.shadowRoot), export: inspect(doc),
                firstMargin: preview.shadowRoot.querySelector('.otw-content-section').firstElementChild.style.marginTop,
                styles: preview.shadowRoot.querySelectorAll('style').length,
                stageCount: document.querySelectorAll('.otw-render-stage').length,
                balanced: RenderTest.metrics.loaded === RenderTest.metrics.unloaded,
                headings: preview.shadowRoot.querySelectorAll('h1,h2,h3,h4,h5,h6').length,
                quote: (() => {
                    const style = getComputedStyle(preview.shadowRoot.querySelector('blockquote'));
                    return { border:style.borderLeftWidth, font:style.fontStyle, size:style.fontSize, color:style.color, shadow:style.boxShadow };
                })(),
                header: getComputedStyle(preview.shadowRoot.querySelector('.otw-code-header')).display,
                dots: Array.from(preview.shadowRoot.querySelector('.otw-code-block').querySelectorAll('.otw-code-dot')).map(dot => dot.textContent),
                titles: ['h1','h2','h3'].map(selector => {
                    const style = getComputedStyle(preview.shadowRoot.querySelector(selector));
                    return { size:parseFloat(style.fontSize), borders:[style.borderTopWidth,style.borderBottomWidth,style.borderLeftWidth], background:style.backgroundColor };
                }),
            };
        }, id);
        assert.equal(result.sameHtml, true, id + ': same HTML');
        assert.equal(result.articleBackground, '', id + ': article must not carry a default background into publishing');
        assert.deepEqual(result.preview, result.export, id + ': same computed styles');
        assert.equal(result.firstMargin, '0px');
        assert.equal(result.styles, 0);
        assert.equal(result.stageCount, 0);
        assert.equal(result.balanced, true);
        assert.ok(result.headings >= 6);
        assert.deepEqual(result.quote, { border:'3px', font:'normal', size:'15px', color:editorialIds.includes(id) ? 'rgb(75, 80, 85)' : 'rgb(68, 68, 68)', shadow:'none' });
        assert.equal(result.header, 'table');
        assert.deepEqual(result.dots, ['\u25cf','\u25cf','\u25cf']);
        if (editorialIds.includes(id)) {
            assert.ok(result.titles[0].size > result.titles[1].size && result.titles[1].size > result.titles[2].size, id + ': distinct heading levels');
            assert.ok(result.titles.every(title => title.borders.some(border => parseFloat(border) > 0) || title.background !== 'rgba(0, 0, 0, 0)'), id + ': all three heading levels must have a visible treatment');
        }
        console.log('PASS canonical preview/export: ' + id);
    }
    const starts = await page.evaluate(async () => {
        const preview = document.querySelector('#preview');
        const doc = document.querySelector('iframe').contentDocument;
        const host = doc.createElement('div');
        host.style.display = 'flow-root'; // Measure from outside the article, including collapsed child margins.
        doc.body.replaceChildren(host);
        const image = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aWQAAAABJRU5ErkJggg==';
        const cases = [
            ['paragraph', '\n\nFirst line\nSecond line\n\nNext', 'p'],
            ['heading', '<p><br></p>\n\n## Title', 'h2'],
            ['image', '<!-- image-prompt: test -->\n![](' + image + ')', 'img'],
            ['linked image', '<p><br><a href="#pic"><img src="' + image + '"></a></p>', 'img'],
            ['list', '- First\n- Next', '.otw-list-item'],
            ['nested text', '<section><div><p>&nbsp;<br></p><p>First</p></div></section>', 'p:last-child'],
            ['blank prefix', '<br>\n\n<p><span>\u200b</span></p>\n\n<div style="display:none"></div>\n\nFirst', 'p:last-child'],
            ['empty heading', '<h2><br></h2>\n\nFirst', 'p'],
            ['rule', '<p></p>\n\n---\n\nNext', 'hr'],
            ['quote', '> First\n>\n> Next', 'blockquote'],
            ['code', '<p>&nbsp;</p>\n\n~~~js\nx()\n~~~', '.otw-code-block'],
        ];
        const failures = [];
        for (const theme of RenderTest.builtinStructuredThemes) {
            const themeCss = RenderTest.themeToCSS(theme);
            for (const [name, markdown, selector] of cases) {
                const article = await RenderTest.ArticleRenderer.render({ app:{}, markdown, themeCss });
                RenderTest.ArticleRenderer.mount(preview, article);
                host.replaceChildren(RenderTest.sanitizeHTMLToDom(article.html));
                for (const [label, container, root] of [['preview', preview, preview.shadowRoot], ['export', host, host]]) {
                    const first = root.querySelector(selector);
                    const gap = first && first.getBoundingClientRect().top - container.getBoundingClientRect().top;
                    if (gap !== 0) failures.push([theme.id, name, label, gap]);
                }
            }
        }
        return failures;
    });
    assert.deepEqual(starts, [], 'Unexpected gap before the first visible block');
    console.log('PASS first visible content starts at zero in all themes, including nested images and lists');
    await mkdir('output/playwright', { recursive: true });
    const headingMarkdown = '# 把写作还给内容\n\n一级标题：文章的核心主题。\n\n## 先把结构搭起来\n\n二级标题：清晰划分章节内容。\n\n### 给段落留一点空间\n\n三级标题：在章节中继续展开细节。\n\n> 好的排版，让读者注意到内容本身。\n\n```javascript\nconst article = {\n  title: "把写作还给内容",\n  ready: true,\n};\n```';
    for (const id of editorialIds) {
        for (const width of [750, 343]) {
            const layout = await page.evaluate(async ({ id, width, markdown }) => {
                const theme = RenderTest.builtinStructuredThemes.find(theme => theme.id === id);
                const host = document.querySelector('#preview'); host.style.width = width + 'px';
                await RenderTest.ArticleRenderer.renderToElement({ app:{}, markdown, themeCss:RenderTest.themeToCSS(theme), container:host });
                const article = host.shadowRoot.querySelector('.otw-content-section');
                const bounds = article.getBoundingClientRect();
                const headings = [...article.querySelectorAll('h1,h2,h3')].map(element => element.getBoundingClientRect());
                return { fits:headings.every(heading => heading.left >= bounds.left && heading.right <= bounds.right + 1),
                    separate:headings.every((heading, index) => !index || heading.top > headings[index - 1].bottom),
                    overflow:host.scrollWidth > host.clientWidth };
            }, { id, width, markdown:headingMarkdown });
            assert.ok(layout.fits && layout.separate && !layout.overflow, id + ': headings must fit at ' + width);
            await page.locator('#preview .otw-content-section').screenshot({path:'output/playwright/theme-' + id + '-' + width + '.png'});
        }
    }
    console.log('PASS all editorial H1/H2/H3 treatments at desktop and mobile widths');
    const quoteCodeMarkdown = [
        '## 安装与运行',
        '```bash\ngit clone https://github.com/JCodesMore/ai-website-cloner-template.git\ncd my-clone\nnpm install\nnpm run check\n```',
        '> 好的排版，让读者注意到内容本身。',
        '> 写作不只是把想法记下来，更是把它们重新整理清楚。\n>\n> **先表达清楚，再考虑修饰**，留一些空白，让重要的话有被看见的空间。',
    ].join('\n\n');
    for (const width of [750, 343]) {
        const compatibility = await page.evaluate(async ({ width, markdown }) => {
            const theme = RenderTest.builtinStructuredThemes.find(theme => theme.id === 'ink');
            const article = await RenderTest.ArticleRenderer.render({ app:{}, markdown, themeCss:RenderTest.themeToCSS(theme) });
            const preview = document.querySelector('#preview'); preview.style.width = width + 'px';
            RenderTest.ArticleRenderer.mount(preview, article);
            const doc = document.querySelector('iframe').contentDocument;
            const cleaned = article.element.cloneNode(true);
            const header = cleaned.querySelector('.otw-code-header');
            const dots = [...header.querySelectorAll('.otw-code-dot')];
            const label = header.querySelector('.otw-code-language');
            const scroll = cleaned.querySelector('.otw-code-scroll');
            const numbers = [...cleaned.querySelectorAll('.otw-line-numbers > span')];
            const code = cleaned.querySelector('.otw-code-text');
            // Target the reported failure mode, not a complete emulation of WeChat's sanitizer.
            for (const span of [...cleaned.querySelectorAll('span')].reverse()) if (!span.hasChildNodes()) span.remove();
            for (const element of [cleaned, ...cleaned.querySelectorAll('*')]) {
                element.removeAttribute('class');
                if (['flex', 'inline-flex'].includes(element.style.display) && header.contains(element)) element.style.removeProperty('display');
            }
            document.querySelector('iframe').style.width = width + 'px';
            doc.body.replaceChildren(cleaned);
            const quote = cleaned.querySelectorAll('blockquote')[1];
            const paragraphs = quote.querySelectorAll('p');
            const labelBounds = label.getBoundingClientRect();
            const dotsBounds = dots.at(-1).getBoundingClientRect();
            const numberLeft = numbers[0].getBoundingClientRect().left;
            scroll.scrollLeft = 70;
            return {
                dots:dots.filter(dot => cleaned.contains(dot)).map(dot => ({ text:dot.textContent, color:doc.defaultView.getComputedStyle(dot).color })),
                headerDisplay:doc.defaultView.getComputedStyle(header).display,
                labelRight:labelBounds.left > dotsBounds.right && labelBounds.width > 0,
                numbers:numbers.map(number => number.textContent),
                lineHeightMatches:doc.defaultView.getComputedStyle(code).lineHeight === doc.defaultView.getComputedStyle(numbers[0]).lineHeight,
                horizontalOverflow:scroll.scrollWidth > scroll.clientWidth,
                scrolled:scroll.scrollLeft,
                fixedNumbers:numbers[0].getBoundingClientRect().left === numberLeft,
                quoteGap:doc.defaultView.getComputedStyle(paragraphs[1]).marginTop,
                quoteSize:doc.defaultView.getComputedStyle(paragraphs[0]).fontSize,
                quoteColor:doc.defaultView.getComputedStyle(quote).color,
                preview:preview.shadowRoot.querySelector('.otw-content-section').outerHTML === article.html,
            };
        }, { width, markdown:quoteCodeMarkdown });
        assert.deepEqual(compatibility.dots, [
            { text:'\u25cf', color:'rgb(255, 95, 86)' },
            { text:'\u25cf', color:'rgb(255, 189, 46)' },
            { text:'\u25cf', color:'rgb(39, 201, 63)' },
        ]);
        assert.equal(compatibility.headerDisplay, 'table');
        assert.ok(compatibility.labelRight);
        assert.deepEqual(compatibility.numbers, ['1','2','3','4']);
        assert.ok(compatibility.lineHeightMatches && compatibility.fixedNumbers && compatibility.preview);
        assert.equal(compatibility.horizontalOverflow, width === 343);
        if (width === 343) assert.ok(compatibility.scrolled > 0);
        assert.equal(compatibility.quoteGap, '10px');
        assert.equal(compatibility.quoteSize, '15px');
        assert.equal(compatibility.quoteColor, 'rgb(75, 80, 85)');
        await page.locator('#preview .otw-content-section').screenshot({ path:'output/playwright/code-quote-' + width + '.png' });
    }
    await page.evaluate(() => {
        document.querySelector('#preview').style.width = '750px';
        document.querySelector('iframe').style.width = '750px';
    });
    console.log('PASS nonempty code dots, class-free header layout, horizontal scrolling and multi-paragraph quotes');
    const regression = await page.evaluate(async () => {
        const theme = structuredClone(RenderTest.builtinStructuredThemes[0]);
        theme.title.h2.after = 'content:"*"; display:inline; color:#ff0000;';
        theme.title.base.content = 'color:#123456;';
        const markdown = '## Decorated\n\n<ol start="3"><li>Third<ul><li>Child</li></ul><ol start="8"><li>Eight</li></ol></li><li value="9">Nine</li></ol>\n\n```js\n/* comment\ncontinued */\nconst x = 1;\n```';
        const article = await RenderTest.ArticleRenderer.render({ app:{}, markdown, themeCss: RenderTest.themeToCSS(theme) });
        const preview = document.querySelector('#preview');
        RenderTest.ArticleRenderer.mount(preview, article);
        const markers = Array.from(article.element.querySelectorAll('.otw-list-marker')).map(el => el.textContent.trim());
        const numbers = Array.from(article.element.querySelectorAll('.otw-line-numbers > span')).map(el => el.textContent);
        await Promise.all([
            RenderTest.ArticleRenderer.renderToElement({ app:{}, markdown:'<!-- delay:80 -->\nOld', container:preview }),
            RenderTest.ArticleRenderer.renderToElement({ app:{}, markdown:'New', container:preview }),
        ]);
        const latest = preview.shadowRoot.textContent;
        RenderTest.ArticleRenderer.clear(preview);
        const message = document.createElement('p'); message.textContent = 'Empty'; preview.append(message);
        return { markers, numbers, decorated: article.element.querySelector('h2').textContent, latest,
            comment: article.element.querySelector('.hljs-comment')?.textContent,
            emptySlot: !!preview.shadowRoot.querySelector('slot'),
        };
    });
    assert.deepEqual(regression.markers, ['3.', '•', '8.', '9.']);
    assert.deepEqual(regression.numbers, ['1','2','3']);
    assert.equal(regression.decorated, 'Decorated*');
    assert.match(regression.comment, /continued/);
    assert.match(regression.latest, /New/);
    assert.doesNotMatch(regression.latest, /Old/);
    assert.equal(regression.emptySlot, true);
    console.log('PASS nested lists, pseudo-elements, multiline highlighting, stale rendering and clearing');
    const mathAndDiagram = await page.evaluate(async () => {
        const container = document.createElement('div');
        container.append(RenderTest.sanitizeHTMLToDom('<span class="math"><mjx-container><span>x</span></mjx-container></span><div class="math"><mjx-container><span>y</span></mjx-container></div>'));
        await RenderTest.waitForAsyncRender(container, 100);
        RenderTest.transformMath(container, '$x$\n\n$$y$$');
        const mathImages = [...container.querySelectorAll('img')].map(image => ({ alt: image.alt, cls: image.className }));
        container.replaceChildren();
        container.append(RenderTest.sanitizeHTMLToDom('<div class="mermaid"><svg xmlns="http://www.w3.org/2000/svg" width="100" height="50" viewBox="0 0 100 50"><rect width="100" height="50" fill="#ed3030"/></svg></div>'));
        await RenderTest.transformMermaid(container);
        const diagram = container.querySelector('img'); await diagram.decode();
        const canvas = document.createElement('canvas'); canvas.width = 200; canvas.height = 100;
        const ctx = canvas.getContext('2d'); ctx.drawImage(diagram, 0, 0);
        container.replaceChildren();
        container.append(RenderTest.sanitizeHTMLToDom('<span class="math"><mjx-container><span>x</span></mjx-container></span><div class="mermaid"></div>'));
        let timedOut = false;
        try { await RenderTest.waitForAsyncRender(container, 100); } catch { timedOut = true; }
        return { mathImages, pixel: [...ctx.getImageData(10, 10, 1, 1).data], timedOut };
    });
    assert.deepEqual(mathAndDiagram.mathImages, [{ alt:'x', cls:'otw-math-inline' }, { alt:'y', cls:'otw-math-block' }]);
    assert.deepEqual(mathAndDiagram.pixel, [237, 48, 48, 255]);
    assert.equal(mathAndDiagram.timedOut, true);
    const labelPixels = await page.evaluate(async () => {
        const svg = new DOMParser().parseFromString('<svg xmlns="http://www.w3.org/2000/svg" width="120" height="40"><foreignObject width="120" height="40"><div xmlns="http://www.w3.org/1999/xhtml" style="font:20px Arial;color:black">Label</div></foreignObject></svg>', 'image/svg+xml').documentElement;
        const url = await RenderTest.svgToDataUrl(svg);
        if (!url) return 0;
        const img = new Image(); img.src = url; await img.decode();
        const canvas = document.createElement('canvas'); canvas.width = img.width; canvas.height = img.height;
        const ctx = canvas.getContext('2d'); ctx.drawImage(img,0,0);
        const data = ctx.getImageData(0,0,canvas.width,canvas.height).data;
        let dark = 0;
        for (let i=0; i<data.length; i+=4) if(data[i]<128 && data[i+3]>0) dark++;
        return dark;
    });
    assert.ok(labelPixels > 10, 'Mermaid HTML labels must remain visible in converted pixels');
    console.log('PASS math pairing, Mermaid pixels and incomplete async rendering');
    const convertedImage = await page.evaluate(async () => {
        const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="20" height="10"><rect width="20" height="10" fill="#00aacc"/></svg>';
        const result = await RenderTest.prepareImageForWechat({ data:new TextEncoder().encode(svg).buffer, name:'mock.svg', mime:'image/svg+xml' }, document);
        const bitmap = await createImageBitmap(new Blob([result.data], { type:result.mime }));
        const canvas = document.createElement('canvas'); canvas.width = 20; canvas.height = 10;
        const ctx = canvas.getContext('2d'); ctx.drawImage(bitmap, 0, 0); bitmap.close();
        return { name:result.name, mime:result.mime, pixel:[...ctx.getImageData(2, 2, 1, 1).data] };
    });
    assert.deepEqual(convertedImage, { name:'mock.png', mime:'image/png', pixel:[0, 170, 204, 255] });
    console.log('PASS generated SVG assets are converted to a WeChat-compatible PNG');

    const outputs = await page.evaluate(async () => {
        const file = new RenderTest.TFile('notes/article.md');
        const pic = new RenderTest.TFile('notes/pic.png'); pic.extension = 'png';
        const dataUrl = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aWQAAAABJRU5ErkJggg==';
        const bytes = Uint8Array.from(atob(dataUrl.split(',')[1]), c => c.charCodeAt(0)).buffer;
        const markdown = '<p><br></p>\n\n![](pic.png)\n\n# Title\n\nFirst line\nSecond line\n\n<p><br></p>\n\n> First quote paragraph\n>\n> Second quote paragraph\n\n```bash\nnpm install\nnpm run check\n```\n\n<a class="internal-link"><img src="pic.png"></a>\n\n<span class="internal-embed image-embed" src="pic.png"></span>';
        const app = { workspace: { getActiveViewOfType: () => null, getLeavesOfType: () => [] },
            metadataCache: { getFirstLinkpathDest: () => pic }, vault: { read: async () => markdown, getResourcePath: () => 'app://vault/notes/pic.png',
                getAbstractFileByPath: path => path === pic.path ? pic : file, readBinary: async () => bytes } };
        const themeCss = RenderTest.themeToCSS(RenderTest.builtinStructuredThemes.find(theme => theme.id === 'ink'));
        const article = await RenderTest.ArticleRenderer.render({ app, markdown, sourcePath:file.path, themeCss });
        const root = article.element;
        const spacing = {
            firstImage: root.firstElementChild.querySelector('img')?.style.marginTop,
            nextImage: root.querySelectorAll('img')[1].style.marginTop,
            heading: root.querySelector('h1').style.marginTop,
            paragraph: root.querySelector('h1 + p').style.marginTop,
            lineHeight: root.querySelector('h1 + p').style.lineHeight,
            breaks: root.querySelectorAll(':scope > p > br').length,
            quotePadding: root.querySelector('blockquote').style.paddingTop,
        };
        const copied = [];
        window.ClipboardItem = class { constructor(data) { this.data = data; } };
        Object.defineProperty(navigator, 'clipboard', { value:{ write: async items => { copied.push(...items); } }, configurable:true });
        await RenderTest.ClipboardExporter.copyArticle(app, article);
        let uploadCount = 0, draft;
        const publisher = { createSession: () => ({ account:{ id:'a', appId:'wx-a' },
            upload: async () => { uploadCount++; return { url:'https://wechat.test/pic.png', media_id:'pic' }; },
            createDraft: async (title, html, cover) => { draft = { title, html, cover }; return 'draft'; } }) };
        const service = new RenderTest.PublishService(app, publisher);
        const request = { file, accountId:'a', title:'Title', themeCss, cover:{ accountId:'a', appId:'wx-a', mediaId:'cover' } };
        const progress = [];
        await service.publish(request, message => progress.push(message));
        const layout = html => {
            const root = document.createElement('div'); root.append(RenderTest.sanitizeHTMLToDom(html));
            for (const image of root.querySelectorAll('img')) { image.setAttribute('src', 'asset'); image.removeAttribute('data-otw-vault-path'); }
            return root.innerHTML;
        };
        const copiedHtml = await copied[0].data['text/html'].text();
        let wrongCover = false;
        try { await service.publish({ ...request, cover:{ ...request.cover, appId:'wx-b' } }, () => {}); } catch { wrongCover = true; }
        let release; const gate = new Promise(resolve => { release = resolve; });
        const originalRead = app.vault.read; app.vault.read = async () => { await gate; return markdown; };
        const job = service.publish(request, () => {});
        let duplicate = false;
        try { await service.publish(request, () => {}); } catch { duplicate = true; }
        service.dispose(); release();
        let stopped = false;
        try { await job; } catch { stopped = true; }
        app.vault.read = originalRead;
        return { spacing, canonical:layout(article.html), copied:layout(copiedHtml), published:layout(draft.html), uploadCount, wrongCover, duplicate, stopped,
            imageCount:article.element.querySelectorAll('img').length, copiedLocal:copiedHtml.includes('data:image/png'), publishedLocal:draft.html.includes('app://'), plain:await copied[0].data['text/plain'].text(), markdown };
    });
    assert.deepEqual(outputs.spacing, { firstImage:'0px', nextImage:'20px', heading:'32px', paragraph:'14px', lineHeight:'1.85', breaks:2, quotePadding:'12px' });
    assert.equal(outputs.canonical, outputs.copied);
    assert.equal(outputs.canonical, outputs.published);
    assert.equal(outputs.uploadCount, 1);
    assert.equal(outputs.imageCount, 3);
    assert.equal(outputs.copiedLocal, true); assert.equal(outputs.publishedLocal, false);
    assert.equal(outputs.plain, outputs.markdown);
    assert.ok(outputs.wrongCover && outputs.duplicate && outputs.stopped);
    console.log('PASS preview/copy/publish parity, local assets, cover isolation, duplicate submission and unload');
    for (const width of [1200, 390]) {
        await page.setViewportSize({ width, height: 900 });
        await page.evaluate(async width => {
            document.body.style.display = 'block';
            document.querySelector('iframe').hidden = true;
            document.querySelector('#preview').style.width = Math.min(750, width - 32) + 'px';
            await RenderTest.ArticleRenderer.renderToElement({ app:{}, markdown:RenderTest.SAMPLE_ARTICLE_MARKDOWN,
                themeCss:RenderTest.themeToCSS(RenderTest.builtinStructuredThemes[3]), container:document.querySelector('#preview') });
            await Promise.all(Array.from(document.querySelector('#preview').shadowRoot.querySelectorAll('img')).map(img => img.decode()));
        }, width);
        await page.screenshot({ path:'output/playwright/render-' + width + '.png', fullPage:true });
        const layout = await page.evaluate(() => {
            const root = document.querySelector('#preview').shadowRoot;
            return { scroll:root.querySelector('.otw-code-scroll').scrollWidth, client:root.querySelector('.otw-code-scroll').clientWidth,
                imgWidth: root.querySelector('img').naturalWidth, width:document.documentElement.scrollWidth };
        });
        assert.ok(layout.imgWidth > 0);
        assert.ok(layout.scroll > layout.client);
        assert.ok(layout.width <= width, 'article must not overflow viewport');
    }
    await page.addStyleTag({ content: ':root{--background-primary:#fff;--background-secondary:#f6f6f7;--background-modifier-hover:#e9e9ed;--text-normal:#27272a;--text-muted:#71717a;--text-error:#bf3939;--background-modifier-border:#e3e3e7;--interactive-accent:#7652db;--text-on-accent:white}*{box-sizing:border-box}.modal-container{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;background:#0005}.modal{background:white}.modal-content{margin:24px;overflow:auto}.setting-item-heading{font-weight:600;padding-bottom:12px}button,input,textarea{font:inherit}button{cursor:pointer}button:not(.clickable-icon){height:40px;padding:8px 14px;background:white;border:1px solid #ddd;border-radius:8px;box-shadow:0 2px 4px #0002;text-align:center;font-size:16px}button:disabled{opacity:.45}' });
    await page.setViewportSize({ width: 1200, height: 900 });
    await page.evaluate(() => {
        window.savedSettings = [];
        const settingsManager = new RenderTest.SettingsManager({ saveData: async data => { savedSettings.push(structuredClone(data)); } });
        window.themePlugin = { settingsManager, themeManager:new RenderTest.ThemeManager(settingsManager) };
        window.themeEditor = new RenderTest.ThemeEditorModal({}, themePlugin); themeEditor.open();
    });
    await page.waitForFunction(() => !!document.querySelector('.otw-theme-editor-preview-content > div')?.shadowRoot?.querySelector('h1'));
    assert.equal(await page.getByLabel('主题名称').getAttribute('readonly'), '');
    const presetAppearance = await page.evaluate(() => {
        const theme = document.querySelector('.otw-theme-editor-item:not(.active)');
        const tab = document.querySelector('.otw-theme-editor-tab');
        const themeStyle = getComputedStyle(theme), tabStyle = getComputedStyle(tab);
        return { height:themeStyle.height, border:themeStyle.borderTopWidth, shadow:themeStyle.boxShadow, align:themeStyle.textAlign,
            tabBorder:tabStyle.borderLeftWidth, tabShadow:tabStyle.boxShadow, kind:document.querySelector('.otw-theme-editor-kind').textContent,
            iconCount:document.querySelectorAll('.otw-theme-editor-icon-btn svg').length,
            paperBackground:getComputedStyle(document.querySelector('.otw-theme-editor-preview-content')).backgroundColor };
    });
    assert.deepEqual(presetAppearance, { height:'34px', border:'0px', shadow:'none', align:'left', tabBorder:'0px', tabShadow:'none', kind:'内置', iconCount:3, paperBackground:'rgb(255, 255, 255)' });
    await page.getByRole('button', { name:'经典', exact:true }).click();
    await page.waitForFunction(() => document.querySelector('.otw-theme-editor-preview-content > div')?.shadowRoot?.querySelector('h2')?.style.borderLeftWidth === '4px');
    await page.screenshot({ path:'output/playwright/theme-editor-preset.png' });
    await page.getByRole('button', { name:'编辑副本', exact:true }).click();
    await page.getByLabel('主题名称').fill('Custom test');
    const cssField = page.getByLabel('全局 CSS', { exact:true });
    await cssField.fill('font-size:16px;color:#123456;line-height:1.8;');
    await page.waitForFunction(() => savedSettings.at(-1)?.structuredThemes[0]?.container.includes('#123456'));
    const custom = await page.evaluate(() => ({ presets:themePlugin.themeManager.getTheme('default').container, custom:themePlugin.themeManager.getAllThemes().at(-1).container }));
    assert.doesNotMatch(custom.presets, /#123456/);
    assert.match(custom.custom, /#123456/);
    for (const width of [1440, 1200, 800, 390]) {
        await page.setViewportSize({ width, height:900 });
        await page.waitForFunction(() => !!document.querySelector('.otw-theme-editor-preview-content > div')?.shadowRoot?.querySelector('h1'));
        await page.screenshot({ path:'output/playwright/theme-editor-' + width + '.png' });
        const fits = await page.evaluate(() => {
            const modal = document.querySelector('.modal').getBoundingClientRect();
            const controlsFit = [...document.querySelectorAll('.otw-theme-editor-header input,.otw-theme-editor-header button,.otw-theme-editor-textarea,.otw-theme-editor-input,.otw-theme-editor-color-value')].every(element => {
                const rect = element.getBoundingClientRect(); return rect.left >= modal.left && rect.right <= modal.right;
            });
            const editor = document.querySelector('.otw-theme-editor-editor').getBoundingClientRect();
            const preview = document.querySelector('.otw-theme-editor-preview-area').getBoundingClientRect();
            const previewInside = preview.bottom <= modal.bottom + 1 && preview.height > 120;
            const separate = editor.right <= preview.left + 1 || editor.bottom <= preview.top + 1;
            return controlsFit && previewInside && separate;
        });
        assert.ok(fits, 'theme editor controls must fit at ' + width);
    }
    await page.setViewportSize({ width:1200, height:900 });
    await page.evaluate(() => document.documentElement.style.cssText = '--background-primary:#202124;--background-secondary:#292a2e;--background-modifier-hover:#36373d;--text-normal:#ededf0;--text-muted:#a5a6b0;--background-modifier-border:#404147;--interactive-accent:#ae98ed');
    await page.screenshot({ path:'output/playwright/theme-editor-dark.png' });
    await page.evaluate(() => document.documentElement.removeAttribute('style'));
    await page.getByRole('button', { name:'删除', exact:true }).click();
    await page.waitForFunction(() => savedSettings.at(-1)?.structuredThemes.length === 0);
    await page.getByRole('button', { name:'关闭', exact:true }).click();
    console.log('PASS read-only presets, editable copies, autosave/delete and responsive theme editor');
    assert.deepEqual(errors, []);
    console.log('PASS desktop/mobile asset and layout checks');
} finally { await browser.close(); }
