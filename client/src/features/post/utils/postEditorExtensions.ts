import { Extension } from '@tiptap/core';
import { Plugin, PluginKey } from '@tiptap/pm/state';
import { Decoration, DecorationSet, type EditorView } from '@tiptap/pm/view';

export const HashtagHighlight = Extension.create({
    name: 'hashtagHighlight',
    addProseMirrorPlugins() {
        return [new Plugin({
            key: new PluginKey('hashtagHighlight'),
            props: {
                decorations: (state) => {
                    const decorations: Decoration[] = [];
                    const hashtagPattern = /(^|[^\p{L}\p{N}_])#([\p{L}\p{N}_]*)/gu;

                    state.doc.descendants((node, position) => {
                        if (!node.isText || !node.text) {
                            return;
                        };

                        for (const match of node.text.matchAll(hashtagPattern)) {
                            const start = position + (match.index ?? 0) + match[1].length;
                            const end = start + match[0].length - match[1].length;
                            decorations.push(Decoration.inline(start, end, { class: 'text-sky-600 font-semibold' }));
                        };
                    });

                    return DecorationSet.create(state.doc, decorations);
                },
            },
        })];
    },
});

export const preventEditorDragDrop = (_view: EditorView, e: DragEvent) => {

    e.preventDefault();
    e.stopPropagation();

    if (e.dataTransfer) {
        e.dataTransfer.dropEffect = 'none';
    };

    return true;
};