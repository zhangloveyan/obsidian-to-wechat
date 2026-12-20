export function cleanObsidianUIElements(element: HTMLElement): void {
    for (const link of Array.from(element.querySelectorAll('.internal-link'))) {
        link.replaceWith(...Array.from(link.childNodes));
    }
    const controls = '.copy-code-button,.clickable-icon,.markdown-embed-link,.collapse-indicator,.file-embed-link,.popover,.tooltip';
    for (const control of Array.from(element.querySelectorAll(controls))) {
        if (!control.closest('.mermaid,.plantuml') && !control.matches('svg') && !control.querySelector('svg')) control.remove();
    }
    for (const pre of Array.from(element.querySelectorAll('pre'))) {
        pre.querySelectorAll('button').forEach(button => button.remove());
        if (pre.matches('.mermaid,.plantuml') || pre.querySelector('svg,.mermaid,.plantuml')) continue;
        for (const child of Array.from(pre.children)) if (child.tagName !== 'CODE') child.remove();
    }
    for (const checkbox of Array.from(element.querySelectorAll<HTMLInputElement>('input.task-list-item-checkbox'))) {
        checkbox.replaceWith(element.ownerDocument.createTextNode(checkbox.checked ? '[x] ' : '[ ] '));
    }
}

// Only follow the leading branch. Images, rules, tables and code blocks are content even without text.
const leadingWrappers = [
    'p,div,article,section:not(.otw-code-block):not(.otw-callout),figure,blockquote',
    'h1,h2,h3,h4,h5,h6,span,a,strong,em,b,i,s,del,u,mark',
].join(',');

export function normalizeArticleStart(container: HTMLElement): void {
    while (container.firstChild) {
        const node = container.firstChild;
        if (node.nodeType === Node.COMMENT_NODE ||
            (node.nodeType === Node.TEXT_NODE && /^[\s\u200b-\u200d\u2060]*$/.test(node.textContent || ''))) {
            node.remove();
            continue;
        }
        if (!node.instanceOf(HTMLElement)) return;
        if (node.hidden || node.style.display === 'none' || node.matches('br,wbr')) {
            node.remove();
            continue;
        }
        if (node.matches(leadingWrappers)) {
            normalizeArticleStart(node);
            if (!node.hasChildNodes()) {
                node.remove();
                continue;
            }
        }
        // The first image or list row can collapse its margin through a zero-margin parent.
        node.setCssStyles({ marginTop: '0' });
        return;
    }
}
