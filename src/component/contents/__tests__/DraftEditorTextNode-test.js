/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @emails oncall+draft_js
 * @format
 * @flow strict-local
 */

'use strict';

jest.mock('UserAgent');

const BLOCK_DELIMITER_CHAR = '\n';
const TEST_A = 'Hello';
const TEST_B = ' World!';

const React = require('React');
const {renderIntoContainer} = require('../../../../scripts/jest/render');

let container;
let DraftEditorTextNode;

beforeEach(() => {
  container = document.createElement('div');
});

const renderTextNode = async element => {
  const instance = React.createRef();
  await renderIntoContainer(
    React.cloneElement(element, {ref: instance}),
    container,
  );
  return instance.current;
};

const initializeTextNode = isIE => {
  // The component reads the user agent when its module loads.
  jest.isolateModules(() => {
    require('UserAgent').isBrowser.mockReturnValue(isIE);
    DraftEditorTextNode = require('DraftEditorTextNode.react');
  });
};

const initializeAsIE = () => initializeTextNode(true);
const initializeAsNonIE = () => initializeTextNode(false);

const expectPopulatedSpan = (stub, testString) => {
  const node = stub._node;
  expect(node).toBeTruthy();
  if (!node) {
    throw new Error('Expected node to exist');
  }
  expect(node.tagName).toBe('SPAN');
  expect(node.childNodes.length).toBe(1);
  expect(node.firstChild && node.firstChild.textContent).toBe(testString);
};

test('must initialize correctly with an empty string, non-IE', async function() {
  initializeAsNonIE();
  const stub = await renderTextNode(
    <DraftEditorTextNode>{''}</DraftEditorTextNode>,
  );
  expect(stub._node && stub._node.tagName).toBe('BR');
});

test('must initialize correctly with an empty string, IE', async function() {
  initializeAsIE();
  const stub = await renderTextNode(
    <DraftEditorTextNode>{''}</DraftEditorTextNode>,
  );
  expectPopulatedSpan(stub, BLOCK_DELIMITER_CHAR);
});

test('must initialize correctly with a string, non-IE', async function() {
  initializeAsNonIE();
  const stub = await renderTextNode(
    <DraftEditorTextNode>{TEST_A}</DraftEditorTextNode>,
  );
  expectPopulatedSpan(stub, TEST_A);
});

test('must initialize correctly with a string, IE', async function() {
  initializeAsIE();
  const stub = await renderTextNode(
    <DraftEditorTextNode>{TEST_A}</DraftEditorTextNode>,
  );
  expectPopulatedSpan(stub, TEST_A);
});

test('must update from empty to non-empty, non-IE', async function() {
  initializeAsNonIE();
  const stub = await renderTextNode(
    <DraftEditorTextNode>{''}</DraftEditorTextNode>,
  );

  await renderTextNode(<DraftEditorTextNode>{TEST_A}</DraftEditorTextNode>);
  expectPopulatedSpan(stub, TEST_A);
});

test('must update from empty to non-empty, IE', async function() {
  initializeAsIE();
  const stub = await renderTextNode(
    <DraftEditorTextNode>{''}</DraftEditorTextNode>,
  );

  await renderTextNode(<DraftEditorTextNode>{TEST_A}</DraftEditorTextNode>);
  expectPopulatedSpan(stub, TEST_A);
});

test('must update from non-empty to non-empty, non-IE', async function() {
  initializeAsNonIE();
  const stub = await renderTextNode(
    <DraftEditorTextNode>{TEST_A}</DraftEditorTextNode>,
  );

  await renderTextNode(
    <DraftEditorTextNode>{TEST_A + TEST_B}</DraftEditorTextNode>,
  );

  expectPopulatedSpan(stub, TEST_A + TEST_B);

  await renderTextNode(<DraftEditorTextNode>{TEST_B}</DraftEditorTextNode>);
  expectPopulatedSpan(stub, TEST_B);
});

test('must update from non-empty to non-empty, non-IE', async function() {
  initializeAsIE();
  const stub = await renderTextNode(
    <DraftEditorTextNode>{TEST_A}</DraftEditorTextNode>,
  );

  await renderTextNode(
    <DraftEditorTextNode>{TEST_A + TEST_B}</DraftEditorTextNode>,
  );
  expectPopulatedSpan(stub, TEST_A + TEST_B);

  await renderTextNode(<DraftEditorTextNode>{TEST_B}</DraftEditorTextNode>);
  expectPopulatedSpan(stub, TEST_B);
});

test('must skip updates if text already matches DOM, non-IE', async function() {
  initializeAsNonIE();
  const stub = await renderTextNode(
    <DraftEditorTextNode>{TEST_A}</DraftEditorTextNode>,
  );

  jest.spyOn(stub, 'render');

  await renderTextNode(<DraftEditorTextNode>{TEST_A}</DraftEditorTextNode>);

  // $FlowExpectedError property render is missing in HTMLDivElement
  expect(stub.render.mock.calls.length).toBe(0);

  // Sanity check that updating is performed when appropriate.
  await renderTextNode(<DraftEditorTextNode>{TEST_B}</DraftEditorTextNode>);

  // $FlowExpectedError property render is missing in HTMLDivElement
  expect(stub.render.mock.calls.length).toBe(1);
});

test('must skip updates if text already matches DOM, IE', async function() {
  initializeAsIE();
  const stub = await renderTextNode(
    <DraftEditorTextNode>{TEST_A}</DraftEditorTextNode>,
  );

  jest.spyOn(stub, 'render');

  await renderTextNode(<DraftEditorTextNode>{TEST_A}</DraftEditorTextNode>);

  // $FlowExpectedError property render is missing in HTMLDivElement
  expect(stub.render.mock.calls.length).toBe(0);

  // Sanity check that updating is performed when appropriate.
  await renderTextNode(<DraftEditorTextNode>{TEST_B}</DraftEditorTextNode>);

  // $FlowExpectedError property render is missing in HTMLDivElement
  expect(stub.render.mock.calls.length).toBe(1);
});

test('must update from non-empty to empty, non-IE', async function() {
  initializeAsNonIE();
  const stub = await renderTextNode(
    <DraftEditorTextNode>{TEST_A}</DraftEditorTextNode>,
  );

  await renderTextNode(<DraftEditorTextNode>{''}</DraftEditorTextNode>);

  expect(stub._node && stub._node.tagName).toBe('BR');
});

test('must update from non-empty to empty, IE', async function() {
  initializeAsIE();
  const stub = await renderTextNode(
    <DraftEditorTextNode>{TEST_A}</DraftEditorTextNode>,
  );

  await renderTextNode(<DraftEditorTextNode>{''}</DraftEditorTextNode>);

  expectPopulatedSpan(stub, BLOCK_DELIMITER_CHAR);
});

test('must render properly into a parent DOM node', async function() {
  initializeAsNonIE();
  await renderTextNode(
    <div>
      <DraftEditorTextNode>{TEST_A}</DraftEditorTextNode>
    </div>,
  );
});

test('must force unchanged text back into the DOM', async function() {
  initializeAsNonIE();
  const stub = await renderTextNode(
    <DraftEditorTextNode>{TEST_A}</DraftEditorTextNode>,
  );

  if (stub._node) {
    stub._node.textContent = TEST_B;
  }

  await renderTextNode(<DraftEditorTextNode>{TEST_A}</DraftEditorTextNode>);

  expect(stub._node && stub._node.textContent).toBe(TEST_A);
});
