/**
 * 内置结构化主题
 */
import type { StructuredTheme } from './theme-types';

const coreThemes: StructuredTheme[] = [
    {
        id: 'default',
        name: '默认',
        isVisible: true,
        isPreset: true,
        container: 'font-size: 16px; color: #000000; line-height: 1.8; letter-spacing: 0.03em;',
        title: {
            h1: {
                base: 'margin: 32px 0 16px; font-size: 2em; letter-spacing: -0.02em; line-height: 1.5;',
                content: 'font-weight: bold; color: #000000;',
                after: '',
            },
            h2: {
                base: 'margin: 28px 0 14px; font-size: 1.5em; letter-spacing: -0.01em; line-height: 1.5;',
                content: 'font-weight: bold; color: #000000;',
                after: '',
            },
            h3: {
                base: 'margin: 24px 0 12px; font-size: 1.25em; line-height: 1.5;',
                content: 'font-weight: bold; color: #000000;',
                after: '',
            },
            base: {
                base: 'margin: 20px 0 10px; font-size: 1em; line-height: 1.5;',
                content: 'font-weight: bold; color: #000000;',
                after: '',
            },
        },
        paragraph: 'margin: 1em 0; line-height: 1.8; font-size: 1em;',
        list: {
            container: 'margin: 1em 0 0 0; padding: 0; color: #000000;',
            item: 'font-size: 1em; color: #000000; line-height: 1.8;',
            taskList: 'list-style: none; font-size: 1em; color: #000000; line-height: 1.8;',
        },
        quote: 'border: 0; border-left: 3px solid #555b64; border-radius: 0 4px 4px 0; padding: 12px 16px; background: #f6f7f9; margin: 20px 0; color: #444444; font-size: 15px; line-height: 1.8; font-style: normal; word-wrap: break-word;',
        code: {
            header: {
                container: 'display: table; table-layout: fixed; width: 100%; padding: 10px 13px; margin: 0; line-height: 13px;',
                dot: 'display: inline-block; margin-right: 5px; font: 20px/13px Arial, sans-serif; vertical-align: middle;',
                colors: ['#ff5f56', '#ffbd2e', '#27c93f'],
            },
            block: 'color: #24292f; background: #f6f8fa; border: 1px solid #d0d7de; border-radius: 8px; padding: 0; margin: 1.5em 0; font-size: 14px; line-height: 1.75;',
            inline: 'background: #f8f8f8; padding: 2px 6px; border-radius: 4px; color: #333; font-size: 14px; border: 1px solid #eee;',
        },
        image: 'max-width: 100%; height: auto; margin: 1em auto; display: block;',
        link: 'color: #3498db; text-decoration: none; border-bottom: 1px solid #3498db;',
        emphasis: {
            strong: 'font-weight: bold; color: #000000;',
            em: 'font-style: italic; color: #000000;',
            del: 'text-decoration: line-through; color: #000000;',
        },
        table: {
            container: 'width: 100%; margin: 1em 0; border-collapse: collapse; border: 1px solid #e1e4e8;',
            header: 'background: #f6f8fa; font-weight: bold; color: #000000; border-bottom: 2px solid #e1e4e8; font-size: 1em;',
            cell: 'border: 1px solid #f0f0f0; color: #000000; font-size: 1em;',
        },
        hr: 'border: none; border-top: 1px solid #f0f0f0; margin: 20px 0;',
        footnote: {
            ref: 'color: #3498db; text-decoration: none; font-size: 0.9em;',
            backref: 'color: #3498db; text-decoration: none; font-size: 0.9em;',
        },
    },
    {
        id: 'wechat-classic',
        name: '经典',
        isVisible: true,
        isPreset: true,
        container: 'font-family: -apple-system-font, BlinkMacSystemFont, "Helvetica Neue", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei UI", "Microsoft YaHei", Arial, sans-serif; font-size: 16px; color: rgba(51, 51, 51, 1); line-height: 1.75; word-break: break-word;',
        title: {
            h1: {
                base: 'font-size: 1.7em; text-align: center; margin: 0.2em 0 1em; line-height: 1.4; padding-bottom: .3em; border-bottom: 2px solid #333333;',
                content: 'font-weight: 700; color: #333333;',
                after: '',
            },
            h2: {
                base: 'display: block; width: 100%; box-sizing: border-box; margin: 1.8em 0 .9em; padding: 0 0 .45em 12px; line-height: 1.35; font-size: 1.35em; border-left: 4px solid #333333; border-bottom: 1px dashed rgba(51, 51, 51, 0.45);',
                content: 'font-weight: 700; color: #111111;',
                after: '',
            },
            h3: {
                base: 'display: block; width: 100%; box-sizing: border-box; margin: 1.8em 0 .9em; padding: 0; line-height: 1.35; font-size: 1.18em;',
                content: 'font-weight: 700; color: #111111;',
                after: '',
            },
            base: {
                base: 'margin: 1.4em 0 .6em; line-height: 1.4; font-size: 1em;',
                content: 'font-weight: 700; color: #333333;',
                after: '',
            },
        },
        paragraph: 'margin: 1em 0; line-height: 1.75; font-size: 1em; text-align: left; text-indent: 0;',
        list: {
            container: 'margin: 1em 0; padding: 0; color: rgba(51, 51, 51, 1);',
            item: 'margin: .45em 0; font-size: 1em; color: rgba(51, 51, 51, 1); line-height: 1.75;',
            taskList: 'list-style: none; margin: .45em 0; font-size: 1em; color: rgba(51, 51, 51, 1); line-height: 1.75;',
        },
        quote: 'border: 0; border-left: 3px solid #333333; border-radius: 0 4px 4px 0; padding: 12px 16px; background: #f7f7f7; margin: 20px 0; color: #444444; font-size: 15px; line-height: 1.8; font-style: normal; word-wrap: break-word;',
        code: {
            header: {
                container: 'display: table; table-layout: fixed; width: 100%; padding: 10px 13px; margin: 0; line-height: 13px;',
                dot: 'display: inline-block; margin-right: 5px; font: 20px/13px Arial, sans-serif; vertical-align: middle;',
                colors: ['#ff5f57', '#febc2e', '#28c840'],
            },
            block: 'color: #24292f; background: #f6f8fa; border: 1px solid #d0d7de; border-radius: 8px; padding: 0; margin: 1.5em 0; font-size: 14px; line-height: 1.75;',
            inline: 'background: #f3f5f7; padding: .15em .35em; border-radius: 4px; color: rgba(51, 51, 51, 1); font-family: Menlo, Monaco, "Courier New", monospace; font-size: 0.9em;',
        },
        image: 'display: block; max-width: 100%; height: auto; margin: .1em auto .5em; border-radius: 8px; box-shadow: 0 4px 8px rgba(0, 0, 0, 0.1);',
        link: 'color: #576b95; text-decoration: none;',
        emphasis: {
            strong: 'font-weight: 700; color: #333333;',
            em: 'font-style: italic; color: rgba(51, 51, 51, 1);',
            del: 'text-decoration: line-through; color: rgba(51, 51, 51, 0.72);',
        },
        table: {
            container: 'width: 100%; margin: 1.2em 0; border-collapse: collapse; border: 1px solid #d1d5db;',
            header: 'border: 1px solid #d1d5db; background: #f8fafc; color: rgba(51, 51, 51, 1); font-weight: 700; font-size: 1em; text-align: left;',
            cell: 'border: 1px solid #d1d5db; color: rgba(51, 51, 51, 1); font-size: 1em; text-align: left;',
        },
        hr: 'border: none; border-top: 1px solid #e5e7eb; margin: 2em 0;',
        footnote: {
            ref: 'color: #576b95; text-decoration: none; font-size: 0.9em;',
            backref: 'color: #576b95; text-decoration: none; font-size: 0.9em;',
        },
    },
    {
        id: 'minimal',
        name: '极简',
        isVisible: true,
        isPreset: true,
        container: 'font-size: 16px; color: #4a4a4a; line-height: 1.8;',
        title: {
            h1: {
                base: 'margin: 32px 0 0; font-size: 2em; letter-spacing: -0.02em; line-height: 1.5; border-bottom: 1px solid #000000;',
                content: 'font-weight: bold; color: #000000;',
                after: '',
            },
            h2: {
                base: 'margin: 28px 0 0; font-size: 1.5em; letter-spacing: -0.01em; line-height: 1.5; border-bottom: 1px solid #262626;',
                content: 'font-weight: bold; color: #262626;',
                after: '',
            },
            h3: {
                base: 'margin: 24px 0 0; font-size: 1.25em; line-height: 1.5; border-bottom: 1px solid #404040;',
                content: 'font-weight: bold; color: #404040;',
                after: '',
            },
            base: {
                base: 'margin: 20px 0 0; font-size: 1em; line-height: 1.5;',
                content: 'font-weight: bold; color: #595959;',
                after: '',
            },
        },
        paragraph: 'line-height: 1.8; margin-top: 1em; font-size: 1em;',
        list: {
            container: 'padding-left: 32px; color: #4a4a4a;',
            item: 'font-size: 1em; color: #4a4a4a; line-height: 1.8;',
            taskList: 'list-style: none; font-size: 1em; color: #4a4a4a; line-height: 1.8;',
        },
        quote: 'border: 0; border-left: 3px solid #262626; border-radius: 0 4px 4px 0; padding: 12px 16px; background: #fafafa; margin: 20px 0; color: #444444; font-size: 15px; line-height: 1.8; font-style: normal; word-wrap: break-word;',
        code: {
            header: {
                container: 'display: table; table-layout: fixed; width: 100%; padding: 10px 13px; margin: 0; line-height: 13px;',
                dot: 'display: inline-block; margin-right: 5px; font: 20px/13px Arial, sans-serif; vertical-align: middle;',
                colors: ['#ff5f56', '#ffbd2e', '#27c93f'],
            },
            block: 'color: #24292f; background: #f6f8fa; border: 1px solid #d0d7de; border-radius: 8px; padding: 0; margin: 1.5em 0; font-size: 14px; line-height: 1.75;',
            inline: 'background: #fafafa; padding: 2px 6px; border-radius: 4px; color: #333; font-size: 14px; border: 1px solid #eee;',
        },
        image: 'max-width: 100%; height: auto; margin: 1em auto; display: block;',
        link: 'color: #262626; text-decoration: none; border-bottom: 1px solid #262626;',
        emphasis: {
            strong: 'font-weight: bold; color: #262626;',
            em: 'font-style: italic; color: #404040;',
            del: 'text-decoration: line-through; color: #595959;',
        },
        table: {
            container: 'width: 100%; margin: 1em 0; border-collapse: collapse; border: 1px solid #f0f0f0;',
            header: 'background: #fafafa; font-weight: bold; color: #4a4a4a; border-bottom: 1px solid #f0f0f0; font-size: 1em;',
            cell: 'border: 1px solid #f0f0f0; color: #4a4a4a; font-size: 1em;',
        },
        hr: 'border: none; border-top: 1px solid #f0f0f0; margin: 20px 0;',
        footnote: {
            ref: 'color: #262626; text-decoration: none; font-size: 0.9em;',
            backref: 'color: #262626; text-decoration: none; font-size: 0.9em;',
        },
    },
];

const sansFont = '-apple-system,BlinkMacSystemFont,"Segoe UI","PingFang SC","Microsoft YaHei",sans-serif';
const serifFont = '"Noto Serif SC","Source Han Serif SC","Songti SC",SimSun,serif';

function createEditorialTheme(id: string, name: string, accent: string, tint: string): StructuredTheme {
    const theme = structuredClone(coreThemes[0]);
    Object.assign(theme, {
        id, name,
        container: `font-family:${sansFont};font-size:16px;color:#292c30;line-height:1.85;letter-spacing:0;`,
        paragraph: 'margin:14px 0;line-height:1.85;font-size:16px;text-indent:0;text-align:left;',
        quote: `border:0;border-left:3px solid ${accent};border-radius:0 4px 4px 0;background:${tint};padding:12px 16px;margin:20px 0;color:#4b5055;font-size:15px;line-height:1.85;font-style:normal;`,
        link: `color:${accent};text-decoration:none;border-bottom:1px solid ${accent};`,
        image: 'display:block;max-width:100%;height:auto;margin:20px auto;border-radius:4px;',
        hr: 'border:0;border-top:1px solid #e6e8eb;margin:26px 0;',
    });
    theme.title = {
        h1: { base:'margin:32px 0 20px;padding:0;font-size:27px;line-height:1.5;letter-spacing:0;', content:'color:#202328;font-weight:700;', after:'' },
        h2: { base:'margin:28px 0 12px;padding:0;font-size:20px;line-height:1.5;letter-spacing:0;', content:`color:${accent};font-weight:700;`, after:'' },
        h3: { base:'margin:24px 0 10px;padding:0;font-size:17px;line-height:1.55;letter-spacing:0;', content:'color:#30343a;font-weight:650;', after:'' },
        base: { base:'margin:20px 0 10px;padding:0;font-size:16px;line-height:1.6;letter-spacing:0;', content:'color:#454b53;font-weight:600;', after:'' },
    };
    theme.list = {
        container:'margin:14px 0;padding:0;color:#292c30;',
        item:'margin:5px 0;font-size:16px;color:#292c30;line-height:1.85;',
        taskList:'margin:5px 0;font-size:16px;color:#292c30;line-height:1.85;',
    };
    theme.emphasis = {
        strong:'font-weight:700;color:#202328;',
        em:'font-style:italic;color:#515761;',
        del:'text-decoration:line-through;color:#89909a;',
    };
    theme.table = {
        container:'width:100%;margin:20px 0;border-collapse:collapse;border:1px solid #e3e7eb;',
        header:`background:${tint};color:${accent};font-weight:600;font-size:14px;text-align:left;border:1px solid #e3e7eb;`,
        cell:'font-size:14px;line-height:1.7;color:#454b53;border:1px solid #e3e7eb;text-align:left;',
    };
    theme.code.block = 'color:#24292f;background:#f6f8fa;border:1px solid #dde2e7;border-radius:6px;padding:0;margin:20px 0;font-size:14px;line-height:1.75;';
    theme.code.inline = `background:${tint};padding:2px 5px;border-radius:3px;color:${accent};font-size:14px;`;
    theme.footnote = {
        ref:`color:${accent};text-decoration:none;font-size:0.9em;`,
        backref:`color:${accent};text-decoration:none;font-size:0.9em;`,
    };
    return theme;
}

const ink = createEditorialTheme('ink', '墨白', '#414851', '#f6f7f8');
ink.title.h1.base += 'padding-bottom:14px;border-bottom:2px solid #30363e;';
ink.title.h2.base += 'padding-bottom:8px;border-bottom:1px solid #dfe3e7;';
ink.title.h2.content = 'font-weight:700;color:#252a30;';
ink.title.h3.base += 'padding-left:10px;border-left:2px solid #737b86;';
ink.link = 'color:#2f6693;text-decoration:none;border-bottom:1px solid #b7ccdc;';

const bamboo = createEditorialTheme('bamboo', '青竹', '#207c67', '#f1f8f5');
bamboo.title.h1.base += 'padding-bottom:12px;border-bottom:2px solid #c7dfd5;';
bamboo.title.h1.content = 'font-weight:700;color:#203b33;';
bamboo.title.h2.base += 'display:inline-block;padding-bottom:6px;border-bottom:2px solid #318970;';
bamboo.title.h3.base += 'padding-left:10px;border-left:2px solid #8bbbaa;';
bamboo.title.h3.content = 'font-weight:650;color:#207c67;';

const sky = createEditorialTheme('sky', '晴蓝', '#2a66b3', '#f2f6fd');
sky.title.h1.base += 'text-align:center;padding-bottom:14px;border-bottom:2px solid #bed3f0;';
sky.title.h1.content = 'font-weight:700;color:#263b54;';
sky.title.h2.base += 'padding:7px 11px;background:#edf3fc;border-radius:3px;';
sky.title.h2.content = 'font-weight:700;color:#28599c;';
sky.title.h3.base += 'padding-bottom:7px;border-bottom:1px solid #bfd3ed;';
sky.title.h3.content = 'font-weight:650;color:#2a66b3;';

const cinnabar = createEditorialTheme('cinnabar', '朱砂', '#b84651', '#fcf4f4');
cinnabar.title.h1.base += `font-family:${serifFont};text-align:center;font-size:28px;padding-bottom:16px;border-bottom:1px solid #b84651;`;
cinnabar.title.h2.base += `font-family:${serifFont};text-align:center;padding:8px 0;border-top:1px solid #eedbdd;border-bottom:1px solid #eedbdd;`;
cinnabar.title.h2.content = 'font-weight:700;color:#b84651;';
cinnabar.title.h3.base += 'padding-bottom:7px;border-bottom:1px solid #eadcdd;';
cinnabar.title.h3.content = 'font-weight:650;color:#923640;';

export const builtinStructuredThemes: StructuredTheme[] = [...coreThemes, ink, bamboo, sky, cinnabar];
