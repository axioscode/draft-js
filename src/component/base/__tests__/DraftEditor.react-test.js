/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @emails oncall+draft_js
 * @format
 */

'use strict';

jest.mock('generateRandomKey');

const ContentBlock = require('ContentBlock');
const ContentState = require('ContentState');
const DraftEditor = require('DraftEditor.react');
const EditorState = require('EditorState');
const React = require('React');
const {renderIntoContainer} = require('../../../../scripts/jest/render');

const createEditorState = () =>
  EditorState.createWithContent(
    ContentState.createFromBlockArray([new ContentBlock({key: 'block'})]),
  );

test('must has generated editorKey', async () => {
  const editor = React.createRef();
  await renderIntoContainer(
    <DraftEditor editorState={createEditorState()} ref={editor} />,
    document.createElement('div'),
  );
  expect(editor.current.getEditorKey()).toMatchSnapshot();
});

test('must has editorKey same as props', async () => {
  const editor = React.createRef();
  await renderIntoContainer(
    <DraftEditor
      editorKey="hash"
      editorState={createEditorState()}
      ref={editor}
    />,
    document.createElement('div'),
  );
  expect(editor.current.getEditorKey()).toMatchSnapshot();
});
