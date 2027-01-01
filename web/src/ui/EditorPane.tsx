import { useEffect, useImperativeHandle, useRef, forwardRef } from 'react';
import { Compartment, EditorState, Prec, type Extension } from '@codemirror/state';
import { EditorView, keymap, lineNumbers, highlightActiveLine } from '@codemirror/view';
import { defaultKeymap } from '@codemirror/commands';
import { markdown } from '@codemirror/lang-markdown';
import { defaultHighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { oneDark } from '@codemirror/theme-one-dark';
import {
  applyRemoteTextToView,
  setViewText,
  updateRemoteCursors,
  zorvCollab,
  type LocalTextChange,
  type RemotePeerCursor,
} from '@zorv/codemirror';
import { statusBar } from './statusBar';
import type { Theme } from './theme';

export type { LocalTextChange, RemotePeerCursor };

export interface EditorPaneHandle {
  applyRemoteText: (nextText: string) => void;
  setInitialText: (text: string) => void;
}

function editorTheme(theme: Theme): Extension {
  return theme === 'dark' ? oneDark : syntaxHighlighting(defaultHighlightStyle);
}

interface EditorPaneProps {
  theme: Theme;
  initialText: string;
  remotePeers: RemotePeerCursor[];
  onLocalChanges: (changes: LocalTextChange[]) => void;
  onCursorChange: (anchor: number, head: number) => void;
  onUndo?: () => void;
  onRedo?: () => void;
}

export const EditorPane = forwardRef<EditorPaneHandle, EditorPaneProps>(function EditorPane(
  { theme, initialText, remotePeers, onLocalChanges, onCursorChange, onUndo, onRedo },
  ref,
) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewRef = useRef<EditorView | null>(null);
  const themeCompartmentRef = useRef(new Compartment());
  const onLocalChangesRef = useRef(onLocalChanges);
  const onCursorChangeRef = useRef(onCursorChange);
  const onUndoRef = useRef(onUndo);
  const onRedoRef = useRef(onRedo);

  onLocalChangesRef.current = onLocalChanges;
  onCursorChangeRef.current = onCursorChange;
  onUndoRef.current = onUndo;
  onRedoRef.current = onRedo;

  useImperativeHandle(
    ref,
    () => ({
      applyRemoteText(nextText: string) {
        if (viewRef.current) {
          applyRemoteTextToView(viewRef.current, nextText);
        }
      },
      setInitialText(text: string) {
        if (viewRef.current) {
          setViewText(viewRef.current, text);
        }
      },
    }),
    [],
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }

    const collab = zorvCollab(
      {
        applyLocalChanges(changes) {
          onLocalChangesRef.current(changes);
        },
      },
      {
        setLocalSelection(anchor, head) {
          onCursorChangeRef.current(anchor, head);
        },
      },
    );

    const crdtUndoKeymap = Prec.highest(
      keymap.of([
        {
          key: 'Mod-z',
          run: () => {
            onUndoRef.current?.();
            return true;
          },
        },
        {
          key: 'Mod-Shift-z',
          run: () => {
            onRedoRef.current?.();
            return true;
          },
        },
        {
          key: 'Ctrl-y',
          run: () => {
            onRedoRef.current?.();
            return true;
          },
        },
      ]),
    );

    const state = EditorState.create({
      doc: initialText,
      extensions: [
        lineNumbers(),
        highlightActiveLine(),
        crdtUndoKeymap,
        keymap.of(defaultKeymap),
        markdown(),
        themeCompartmentRef.current.of(editorTheme(theme)),
        collab,
        EditorView.lineWrapping,
        statusBar,
      ],
    });

    const view = new EditorView({
      state,
      parent: container,
    });
    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
  }, []);

  useEffect(() => {
    viewRef.current?.dispatch({
      effects: themeCompartmentRef.current.reconfigure(editorTheme(theme)),
    });
  }, [theme]);

  useEffect(() => {
    if (viewRef.current) {
      updateRemoteCursors(viewRef.current, remotePeers);
    }
  }, [remotePeers]);

  return <div ref={containerRef} className="editor-pane" />;
});
