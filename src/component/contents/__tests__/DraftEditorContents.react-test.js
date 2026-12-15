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

const Editor = require('DraftEditor.react');
const EditorState = require('EditorState');
const RichUtils = require('RichTextEditorUtil');

const React = require('react');
const {renderIntoContainer} = require('../../../../scripts/jest/render');

test('defaults to "unstyled" block type for unknown block types', async () => {
  const CUSTOM_BLOCK_TYPE = 'CUSTOM_BLOCK_TYPE';

  function CustomText(props) {
    // contrived example
    return (
      <p>
        <b>{props.children}</b>
      </p>
    );
  }

  class Container extends React.Component {
    constructor(props) {
      super(props);
      this.state = {
        editorState: EditorState.createEmpty(),
      };
    }
    toggleCustomBlock = () => {
      this.setState(({editorState}) => ({
        editorState: RichUtils.toggleBlockType(editorState, CUSTOM_BLOCK_TYPE),
      }));
    };
    blockRenderFn(block) {
      if (block.getType() === CUSTOM_BLOCK_TYPE) {
        return {
          component: CustomText,
          editable: true,
        };
      }
      return null;
    }
    render() {
      return (
        <div className="container-root">
          <div>
            <button onClick={this.toggleCustomBlock}>CenterAlign</button>
          </div>
          <Editor
            placeholder="Type away :)"
            editorState={this.state.editorState}
            blockRendererFn={this.blockRenderFn}
            onChange={this._handleChange}
          />
        </div>
      );
    }
    _handleChange = editorState => {
      this.setState({editorState});
    };
  }

  const container = document.createElement('div');
  await renderIntoContainer(<Container />, container);
  await React.act(async () => {
    container.querySelector('button').click();
  });

  const block = container.querySelector('[data-block="true"]');
  expect(block.tagName).toBe('DIV');
  expect(block.querySelector('p > b')).not.toBeNull();
});
