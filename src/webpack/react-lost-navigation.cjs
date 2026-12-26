/**
 * Webpack loader (see next.config.ts) — fixes one line of the React that
 * Next 15.5 ships inside itself, for the browser build only.
 *
 * What customers saw: on a category page, choosing a phone model, a sort or
 * "page 2" did nothing, and the menu stayed grey until they touched something
 * else. The answer had arrived (200): React lost it.
 *
 * Why: while React prepares the new page and has to wait for a piece of it,
 * that piece can arrive during the same render. React is told ("ping") but
 * ignores it at that moment and does not write it down, so nothing ever
 * starts the render again. The line below writes it down, as React already
 * does one branch further. Same bug as github.com/facebook/react/pull/36134.
 *
 * Measured on /fr/category/coques-samsung → ?page=2 (Dec 2026, test copy):
 * stuck 9 times out of 10 before, 0 out of 10 after.
 *
 * Kept inside src/: the deploy script copies src/, public/, messages/ and a
 * fixed list of root files, and nothing else.
 *
 * To remove once Next ships a React with the fix: src/__tests__/
 * react-lost-navigation.test.ts fails when the line is no longer there.
 */

const IGNORED = /\? 0 === \(executionContext & 2\) && prepareFreshStack\(root, 0\)\s*: \(workInProgressRootPingedLanes \|= pingedLanes\)/;

const WRITTEN_DOWN =
  '? (0 === (executionContext & 2) ? prepareFreshStack(root, 0) : (workInProgressRootPingedLanes |= pingedLanes))' +
  ' : (workInProgressRootPingedLanes |= pingedLanes)';

module.exports = function reactLostNavigation(source) {
  if (!IGNORED.test(source)) {
    // Another version of React: leave it as it is, never break the build.
    this.emitWarning(new Error('react-lost-navigation: line not found, React left unchanged'));
    return source;
  }
  return source.replace(IGNORED, WRITTEN_DOWN);
};
