## Flatten a nested array (without Array.flat)

> Flatten this array: [5, 9, [11, 56, 76, 8], [20, 43]]
> Flatten a nested array
> Flatten an Array Without Array.flat(): [1,2,3,[4,5,6,[7,8,[10,11]]],9] → [1,2,3,4,5,6,7,8,10,11,9]
> Explain the time and space complexity
> Discuss different approaches and possible optimizations

```js
// 1. Recursion: the clearest
function flatten(arr) {
  const result = [];
  for (const item of arr) {
    if (Array.isArray(item)) result.push(...flatten(item));
    else result.push(item);
  }
  return result;
}

// 2. Iterative with a stack: no recursion depth limit
function flattenIterative(arr) {
  const stack = [...arr];
  const result = [];
  while (stack.length) {
    const item = stack.pop();
    if (Array.isArray(item)) stack.push(...item);
    else result.push(item);
  }
  return result.reverse(); // pop works from the end
}

// 3. With a depth, like Array.prototype.flat
const flatDepth = (arr, depth = 1) =>
  depth > 0 ? arr.reduce((acc, x) => acc.concat(Array.isArray(x) ? flatDepth(x, depth - 1) : x), []) : arr.slice();

flatten([1, 2, 3, [4, 5, 6, [7, 8, [10, 11]]], 9]); // [1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 9]
```

**Complexity**: time **O(n)**, where *n* is the total number of elements across all levels (each is visited once); space **O(n)** for the result, plus **O(d)** call stack for recursion depth *d*.

### In plain words

Walk the array: push plain values, and when you hit an array, recurse into it. O(n) time, since every element is touched once.

### Go deeper

Optimisations to discuss: `result.push(...flatten(item))` creates temporary arrays and can hit the argument-count limit on huge arrays, so pass the accumulator down instead (`helper(item, result)`). The stack version avoids stack overflow on very deep nesting. `reduce` with `concat` is elegant but copies on every step (O(n²) in the worst case). A generator (`function* flat(arr) { for (const x of arr) Array.isArray(x) ? yield* flat(x) : yield x; }`) flattens lazily.

## Find the first repeating character in a string

> Find the first repeating character in a string.
> Find the First Repeating Character, example: "success" → "c"

Walk the string and remember what you've seen; the first character already in the set is the answer.

```js
function firstRepeating(str) {
  const seen = new Set();
  for (const char of str) {
    if (seen.has(char)) return char;
    seen.add(char);
  }
  return null;
}

firstRepeating("success"); // "c": the second "c" appears before the second "s"
firstRepeating("abc");     // null
```

Time **O(n)**, space **O(k)**, where *k* is the number of distinct characters (bounded by the alphabet).

### In plain words

Keep a Set of what you've seen; the first character already in it is the answer. O(n).

### Go deeper

Clarify the definition first: "first character whose repeat comes earliest" (above, gives `"c"`) versus "first character in the string that occurs more than once" (gives `"s"`; count everything with a `Map`, then scan again). Ask about case sensitivity and Unicode: `for…of` iterates code points, so emoji work, unlike `str[i]`.

## What is the difference between debouncing and throttling? Implement both.

> What is the difference between debouncing and throttling? Implement both.
> Implement debouncing in vanilla JavaScript.
> "What's the difference between debounce and throttle?"
> Debouncing & Throttling (JavaScript topics list)

- **Debounce**: run the function only after the calls **stop** for *wait* ms. Each call resets the timer. Use it for search-as-you-type, auto-save and resize-end.
- **Throttle**: run it **at most once every** *wait* ms while calls keep coming. Use it for scroll and resize handlers, mouse move and rate-limited buttons.

```js
function debounce(fn, wait = 300) {
  let timer;
  function debounced(...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), wait);
  }
  debounced.cancel = () => clearTimeout(timer);
  return debounced;
}

function throttle(fn, wait = 100) {
  let last = 0;
  let timer;
  return function throttled(...args) {
    const remaining = wait - (Date.now() - last);
    if (remaining <= 0) {
      clearTimeout(timer);
      timer = undefined;
      last = Date.now();
      fn.apply(this, args);
    } else if (!timer) {
      // trailing call, so the last event isn't lost
      timer = setTimeout(() => {
        last = Date.now();
        timer = undefined;
        fn.apply(this, args);
      }, remaining);
    }
  };
}

input.addEventListener("input", debounce((e) => search(e.target.value), 300));
window.addEventListener("scroll", throttle(updateProgressBar, 100));
```

### In plain words

Debounce waits until the calls stop, which is good for search inputs. Throttle lets one through every N ms, which is good for scroll handlers.

### Go deeper

Options worth mentioning: `leading` (fire on the first call) and `trailing` (fire after the last), `maxWait` for debounce (lodash's throttle is a debounce with `maxWait`), and `cancel`/`flush`. In React, create the debounced function once (`useMemo` or `useRef`) and cancel it on unmount; otherwise every render creates a new timer. For visual updates, `requestAnimationFrame` is a natural throttle.

## Implement getElementsByClassName on a DOM tree

> DOM traversal: getByClassName on a raw HTML tree
> Follow-up: getByClassHierarchy for a > d chains
> Recursion vs TreeWalker/NodeIterator

Walk the tree depth-first and collect elements whose `classList` contains the class.

```js
function getByClassName(root, className) {
  const result = [];
  (function visit(node) {
    if (node.classList?.contains(className)) result.push(node);
    for (const child of node.children) visit(child);
  })(root);
  return result;
}

// "a > b > d": each element must be a direct child of a match for the previous class
function getByClassHierarchy(root, path) {
  const classes = path.split(">").map((c) => c.trim());
  let current = getByClassName(root, classes[0]);
  for (const cls of classes.slice(1)) {
    current = current.flatMap((parent) => [...parent.children].filter((el) => el.classList.contains(cls)));
  }
  return [...new Set(current)];
}
```

Time **O(n)** for the first (every node once). The hierarchy version is O(n) for the first step plus the children of the matches at each level.

**Recursion vs TreeWalker**: recursion is short, but very deep trees can overflow the call stack. A `TreeWalker` (or an explicit stack) iterates without recursion and is built for this, with a filter for element nodes:

```js
function getByClassNameWalker(root, className) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT, {
    acceptNode: (el) => (el.classList.contains(className) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP),
  });
  const result = [];
  while (walker.nextNode()) result.push(walker.currentNode);
  return result;
}
```

### In plain words

Depth-first walk: check the node, then recurse into its children, collecting matches.

### Go deeper

Clarify `a > d` (direct child) versus `a d` (any descendant); for descendants, search the subtree of each match and deduplicate. The real `getElementsByClassName` returns a *live* `HTMLCollection` that updates as the DOM changes; `querySelectorAll` returns a static `NodeList`. `TreeWalker` with `FILTER_REJECT` skips a whole subtree, while `FILTER_SKIP` skips only the node, a distinction `NodeIterator` doesn't have.
