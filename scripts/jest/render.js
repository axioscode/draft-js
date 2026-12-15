/**
 * Copyright (c) Facebook, Inc. and its affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 *
 * @format
 */

'use strict';

const {act} = require('react');
const {createRoot} = require('react-dom/client');
const ReactTestRenderer = require('react-test-renderer');
const {transformSnapshotProps} = require('_DraftTestHelper');

const domRoots = new Map();
const testTrees = [];

afterEach(async () => {
  try {
    await act(async () => {
      domRoots.forEach(root => root.unmount());
      testTrees.forEach(tree => tree.unmount());
    });
  } finally {
    domRoots.forEach((root, container) => container.remove());
    domRoots.clear();
    testTrees.length = 0;
  }
});

async function renderIntoContainer(element, container) {
  let root = domRoots.get(container);
  if (root == null) {
    document.body.appendChild(container);
    root = createRoot(container);
    domRoots.set(container, root);
  }
  await act(async () => {
    root.render(element);
  });
}

async function renderTestTree(element) {
  let tree;
  await act(async () => {
    tree = ReactTestRenderer.create(element);
  });
  testTrees.push(tree);
  return tree;
}

async function renderSnapshot(element) {
  const tree = await renderTestTree(element);
  // React 19 includes refs in this tree, but they are not rendered attributes.
  return transformSnapshotProps(tree.toJSON(), ['data-reactroot', 'ref']);
}

module.exports = {renderIntoContainer, renderSnapshot, renderTestTree};
