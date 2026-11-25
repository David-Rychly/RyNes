## What is the difference between var, let and const?

> Difference between let, var, const?
> Difference between var, let, and const
> Explain the difference between var, let, and const in JavaScript.

`var` is function-scoped, hoisted and initialised to `undefined`, and can be redeclared. `let` and `const` are block-scoped and hoisted too, but sit in the *temporal dead zone* until their line runs, so reading them early throws. `const` can't be reassigned, but the value it points to can still change.

```js
console.log(a); // undefined
var a = 1;

console.log(b); // ReferenceError: Cannot access 'b' before initialization
let b = 2;

const user = { name: "Jana" };
user.name = "Petr"; // fine, the object is mutable
user = {};          // TypeError: Assignment to constant variable
```

Default to `const`, use `let` when you reassign, and avoid `var`.

### In plain words

Honestly, just use `const` by default and `let` when you need to reassign. `var` leaks out of blocks, so it bites you in loops and `if`s. And remember `const` only locks the variable, not the object behind it.

### Go deeper

- The classic loop bug: with `var` every callback shares one `i`; `let` creates a fresh binding per iteration.

  ```js
  for (var i = 0; i < 3; i++) setTimeout(() => console.log(i)); // 3 3 3
  for (let j = 0; j < 3; j++) setTimeout(() => console.log(j)); // 0 1 2
  ```
- Top-level `var` becomes a property of `window` in scripts; `let`/`const` don't.
- For a truly immutable object use `Object.freeze` (shallow) or `as const` in TypeScript.

## What is hoisting?

> Hoisting (JavaScript topics list)
> What is Hoisting?

Before code runs, the engine registers every declaration in its scope. Function declarations are hoisted *with their body*, so you can call them before the line they're on. `var` is hoisted and set to `undefined`. `let`, `const` and `class` are hoisted but not initialised (temporal dead zone).

```js
greet();            // works: "Hi"
function greet() { console.log("Hi"); }

sayBye();           // TypeError: sayBye is not a function
var sayBye = () => console.log("Bye");
```

### In plain words

JS registers all declarations before it runs anything. Function declarations come fully ready, so you can call them "before" they're written. `var` exists early but is `undefined`, and `let`/`const` exist but throw if you touch them too soon.

### Go deeper

Function expressions and arrow functions follow the rules of the variable they're assigned to. Hoisting is a mental model: really, the engine creates bindings during the *creation phase* of an execution context, before the *execution phase*.

## What does this code print? (function declaration vs expression)

> 165/500) What happens when this code is executed? `sayHello()` before `var sayHello = function…` and `function sayHello…`

```js
sayHello();

var sayHello = function () {
  console.log("Hello from Expression!");
};

function sayHello() {
  console.log("Hello from Declaration!");
}
```

It prints **`Hello from Declaration!`**. Both names are hoisted, and the function declaration wins at creation time (a `var` declaration never overwrites an existing binding with `undefined`). The assignment to the expression happens only when its line runs, *after* the call. Calling `sayHello()` again after the assignment would print the expression's message.

### In plain words

It prints "Hello from Declaration!". Both `sayHello`s get hoisted, but only the function declaration comes with its body. The `var` assignment only happens when its line runs, which is after the call.
## What are closures and why do we need them?

> What are closures in JavaScript and how do you use them?
> What are Closures, and where have you used them in projects?
> Why do we need closures?
> "What is a closure?"
> Closures (JavaScript topics list)
> Do closures store values or references?
> How can closures accidentally cause memory leaks?
> What happens to closure variables during mark-and-sweep?
> Why don't cyclic references break modern garbage collectors?

A closure is a function together with the variables from the scope it was created in. The function keeps access to them even after the outer function has returned. Closures give you private state, factories and callbacks that remember context.

```js
function createCounter() {
  let count = 0; // private: nothing outside can touch it
  return {
    increment: () => ++count,
    current: () => count,
  };
}

const counter = createCounter();
counter.increment();
counter.current(); // 1
```

Where you use them every day: event handlers, `debounce`/`throttle`, React hooks (every render's handlers close over that render's props and state), memoisation, and module patterns.

### In plain words

A function keeps access to the variables around it from when it was created, even after the outer function has returned. That's how you get private state without classes, and why every callback "remembers" its context.

### Go deeper

- **References, not copies.** A closure keeps the variable binding (the environment record) alive, so it sees later changes.
- **Leaks:** a long-lived closure (a global listener, a timer, a cache) keeps everything it references reachable, including large objects or detached DOM nodes. Remove listeners and clear timers.
- **Mark-and-sweep:** the GC starts from roots (globals, the stack) and marks everything reachable. Closure variables survive as long as some reachable function references their environment. Engines like V8 only keep the variables a closure actually uses, though all closures created in one scope share the same context object.
- **Cycles** are fine: mark-and-sweep only asks "is this reachable from a root?", so an unreachable cycle is collected. Reference counting, used by old IE for DOM objects, is what leaked on cycles.

## What is prototypal inheritance?

> What is prototype inheritance?

Every object has a hidden link, `[[Prototype]]`, to another object. When a property isn't found on the object, JavaScript looks it up the chain until it reaches `null`. `class` is syntax on top of this.

```js
const animal = { speak() { return `${this.name} makes a sound`; } };
const dog = Object.create(animal);
dog.name = "Rex";
dog.speak(); // "Rex makes a sound": found on the prototype

class Cat { meow() {} }
Object.getPrototypeOf(new Cat()) === Cat.prototype; // true
```

### In plain words

Objects have a hidden link to another object. If a property isn't on the object, JS walks up that chain to find it. `class` is just nicer syntax on top of this.

### Go deeper

Methods on `prototype` are shared by all instances (memory-efficient), while instance fields are per object. Use `Object.hasOwn(obj, key)` to tell own properties from inherited ones. Changing prototypes at runtime (`Object.setPrototypeOf`) deoptimises engines; avoid it.

## How does `this` work, and what are call, apply and bind?

> Call, Apply & Bind → Difference + implement their polyfills

`this` is decided by *how* a function is called: `obj.fn()` gives `obj`, a plain `fn()` gives `undefined` in strict mode, `new` gives the new object, and arrow functions take `this` from where they were defined. `call`, `apply` and `bind` set it explicitly:

- `fn.call(ctx, a, b)` calls now, arguments listed.
- `fn.apply(ctx, [a, b])` calls now, arguments as an array.
- `fn.bind(ctx, a)` returns a new function with `this` (and optionally the first arguments) fixed.

```js
Function.prototype.myCall = function (ctx, ...args) {
  ctx = ctx == null ? globalThis : Object(ctx); // primitives like "abc" get boxed, as in the real call
  const key = Symbol();
  ctx[key] = this;            // `this` is the function being called
  const result = ctx[key](...args);
  delete ctx[key];
  return result;
};

Function.prototype.myApply = function (ctx, args = []) {
  return this.myCall(ctx, ...args);
};

Function.prototype.myBind = function (ctx, ...bound) {
  const fn = this;
  return function (...args) {
    return fn.myCall(ctx, ...bound, ...args);
  };
};
```

### In plain words

`this` is whatever's left of the dot when you call the function, not where you wrote it. Lose the dot and you lose `this`. `call`/`apply` set it for one call, and `bind` gives you a copy with it locked in.

### Go deeper

A full `bind` polyfill also handles `new boundFn()`, where `this` should be the new instance, not `ctx`: check `this instanceof boundFn` and set the prototype. Using a `Symbol` key avoids clobbering an existing property on `ctx`.

## Why were arrow functions introduced?

> Why were Arrow Functions introduced when traditional functions already existed?

Mainly for `this`. Arrow functions don't have their own `this`, `arguments`, `super` or `new.target`; they use the surrounding ones. Before them you had to write `const self = this` or `.bind(this)` for callbacks. They're also shorter for small callbacks.

```js
class Timer {
  seconds = 0;
  start() {
    setInterval(() => this.seconds++, 1000); // `this` is the Timer
  }
}
```

### In plain words

Mostly to stop the `const self = this` dance. Arrow functions don't have their own `this`; they use the one from where they're written, which is what you want in callbacks. Plus they're shorter.

### Go deeper

Arrow functions can't be constructors (no `new`), have no `prototype`, and are a poor fit for object methods that need `this` to be the object. Their `this` can't be changed with `call` or `bind`.

## What are generator functions?

> What are Generator Functions?

A generator (`function*`) can pause at `yield` and resume later. Calling it returns an iterator; each `next()` runs to the next `yield`. Generators are good for lazy sequences, custom iterables and step-by-step flows.

```js
function* ids() {
  let id = 1;
  while (true) yield id++;
}

const next = ids();
next.next().value; // 1
next.next().value; // 2

for (const n of take(ids(), 3)) console.log(n);
function* take(it, n) { for (const x of it) { if (n-- <= 0) return; yield x; } }
```

### In plain words

A function that can pause. Each `yield` hands out a value and waits until you ask for the next one. Handy for lazy or endless sequences.

### Go deeper

`next(value)` sends a value back in as the result of `yield`, which is how co-routine libraries (and redux-saga) build async flows. `async function*` plus `for await…of` handles async streams such as paginated APIs.

## What is the difference between map, filter, reduce and forEach?

> Difference between map(), filter(), reduce(), and forEach()
> map/filter/reduce (JavaScript topics list)

- `map` returns a new array of the same length, each item transformed.
- `filter` returns a new array with the items that pass a test.
- `reduce` folds the array into one value of any shape.
- `forEach` returns `undefined`; it's only for side effects.

```js
const fills = [{ litres: 40, price: 39 }, { litres: 12, price: 40 }];

fills.map((f) => f.litres * f.price);   // [1560, 480]
fills.filter((f) => f.litres > 20);     // [{ litres: 40, … }]
fills.reduce((sum, f) => sum + f.litres, 0); // 52
fills.forEach((f) => console.log(f));
```

### In plain words

`map` transforms every item, `filter` keeps some, `reduce` squashes everything into one value, and `forEach` just runs side effects and returns nothing. The first three give you a new array or value and don't touch the original.

### Go deeper

None of them mutate the array (unless your callback does). You can't `break` out of `forEach`; use `for…of`, `some` or `find`. `forEach` doesn't wait for `async` callbacks; use `for…of` with `await`, or `Promise.all(arr.map(...))`.

## How do you sum an array without a for loop?

> Find the Sum Without a for Loop (hint: reduce() / recursion)

```js
const sum = (nums) => nums.reduce((total, n) => total + n, 0);

// Recursion
const sumRec = ([first, ...rest]) => (first === undefined ? 0 : first + sumRec(rest));

sum([1, 2, 3]); // 6
```

Always pass the initial value `0`, or `reduce` throws on an empty array.

### In plain words

`reduce` with a starting value of 0. Don't skip the 0, or an empty array throws.
## What is the difference between a deep copy and a shallow copy?

> Deep Copy vs Shallow Copy → Understand the difference, behavior, and different ways to achieve both.
> structuredClone vs JSON deep copy

A shallow copy copies the top level only; nested objects are still shared. A deep copy copies everything, so changes never leak back.

```js
const original = { name: "Jana", address: { city: "Brno" } };

const shallow = { ...original };          // or Object.assign({}, original)
shallow.address.city = "Praha";
original.address.city;                    // "Praha": shared

const deep = structuredClone(original);
deep.address.city = "Ostrava";
original.address.city;                    // still "Praha"
```

### In plain words

Spread only copies the top level; nested objects are still shared, so changing them changes the original. `structuredClone` copies all the way down.

### Go deeper

`JSON.parse(JSON.stringify(x))` drops functions, `undefined` and symbols, turns `Date` into strings, breaks on `BigInt` and throws on cycles. `structuredClone` handles `Date`, `Map`, `Set`, typed arrays and cycles, but not functions, DOM nodes or class prototypes (instances come back as plain objects).

## How does ?? differ from ||?

> How does the Nullish Coalescing Operator (??) differ from OR (||)?

`||` falls back on any *falsy* value (`0`, `""`, `false`, `NaN`, `null`, `undefined`). `??` falls back only on `null` or `undefined`. Use `??` when `0` or an empty string are valid values.

```js
const litres = 0;
litres || 10; // 10, wrong: 0 is a real value
litres ?? 10; // 0
```

### In plain words

`||` falls back on anything falsy, including `0` and `""`. `??` only falls back on `null` or `undefined`. Use `??` when zero is a real value.

### Go deeper

`??=` assigns only if the value is nullish: `options.retries ??= 3`. You can't mix `??` with `||` or `&&` without parentheses; that's a syntax error by design.

## What are WeakMap and WeakSet, and when would you use them?

> What are WeakMap and WeakSet, and when would you use them?
> How WeakMap avoids leaks on DOM node keys
> WeakMap vs native private fields

Their keys must be objects and are held *weakly*: if nothing else references the key, the entry can be garbage-collected. They aren't iterable and have no `size`. Use them to attach data to objects you don't own without keeping those objects alive.

```js
const clicks = new WeakMap();

function track(button) {
  clicks.set(button, (clicks.get(button) ?? 0) + 1);
}
// When the button is removed from the DOM and dropped, its entry goes too.
```

### In plain words

Like a Map, but keys must be objects and they don't keep those objects alive. When the object is gone, its entry goes too. Perfect for attaching data to DOM nodes or objects you don't own.

### Go deeper

- With a normal `Map`, a removed DOM node used as a key stays in memory as long as the map lives. `WeakMap` fixes that.
- Before `#private` class fields, a module-level `WeakMap` keyed by `this` was the way to get truly private instance data. Private fields are now simpler and faster; `WeakMap` is still useful for data about objects created elsewhere.
- `WeakRef` and `FinalizationRegistry` go further, but GC timing isn't guaranteed, so don't build logic on them.

## What are JavaScript Proxies and how can they be used?

> What are JavaScript Proxies and how can they be used?

A `Proxy` wraps an object and intercepts operations on it (`get`, `set`, `has`, `deleteProperty`, …) through *traps*. Used for validation, logging, default values and reactivity (Vue 3 and MobX are built on them).

```js
const settings = new Proxy({}, {
  set(target, key, value) {
    if (key === "volume" && (value < 0 || value > 100)) throw new RangeError("0–100");
    target[key] = value;
    return true;
  },
  get: (target, key) => target[key] ?? "not set",
});
```

### In plain words

A wrapper that intercepts reads and writes on an object. Good for validation, defaults or logging; Vue's reactivity is built on it.

### Go deeper

Pair traps with `Reflect` (`Reflect.get(target, key, receiver)`) to keep default behaviour correct with getters and inheritance. Proxies add overhead on every access, so avoid them on hot paths.

## What does splice() return? (output question)

> 169/500) What gets logged to the console when this code executes? `fruits.splice(1, 2, 'kiwi', 'mango')`

```js
const fruits = ["apple", "banana", "cherry", "date"];
const result = fruits.splice(1, 2, "kiwi", "mango");

console.log(fruits.length); // 4
console.log(result);        // ["banana", "cherry"]
```

`splice` *mutates* the array (now `["apple", "kiwi", "mango", "date"]`) and *returns the removed items*. Don't confuse it with `slice`, which returns a copy and doesn't mutate. The non-mutating version is `toSpliced`.

### In plain words

The trap: `splice` changes the array in place and returns the removed items, not the new array. So you get 4 and `["banana", "cherry"]`.
## What is currying? Implement an infinite sum.

> Currying – Infinite Sum: sum(10)(20)(30)(); // 60

Currying turns `f(a, b, c)` into `f(a)(b)(c)`. For the infinite sum, return a function that keeps adding until it's called with no argument.

```js
function sum(a) {
  return function next(b) {
    if (b === undefined) return a;
    a += b;
    return next;
  };
}

sum(10)(20)(30)();             // 60
sum(10)(20)(30)(40)(50)(60)(); // 210
```

### In plain words

Pass arguments one at a time: `f(a)(b)(c)`. For the infinite sum, keep returning the same function with a running total until it's called empty.

### Go deeper

A generic `curry(fn)` uses `fn.length` to know when it has enough arguments:

```js
const curry = (fn) => function curried(...args) {
  return args.length >= fn.length ? fn(...args) : (...more) => curried(...args, ...more);
};
```

## How does garbage collection work, and how can you help it?

> How does JavaScript garbage collection work, and how can you optimize for it?

Engines use *mark-and-sweep*: from the roots (globals, the call stack) they mark everything reachable and free the rest. V8 is *generational*: most objects die young, so a cheap, frequent "scavenge" cleans new objects and a slower mark-compact handles old ones.

Help it by not keeping things reachable you don't need: remove listeners, clear timers, cap caches, avoid globals, and don't hold detached DOM nodes. In hot loops, avoid creating lots of short-lived objects.

### In plain words

The engine frees anything you can't reach from the globals or the call stack anymore. Leaks happen when you accidentally keep things reachable: listeners never removed, timers never cleared, caches that only grow.

### Go deeper

Hidden classes and inline caching (V8): objects created with the same properties in the same order share a "shape", so property access is fast. Adding properties in different orders, or using `delete`, creates new shapes and makes call sites *polymorphic*, which is slower. The JIT (TurboFan) optimises hot functions on assumptions about types and *deoptimises* when they break, so keep the types passed to a function stable.

## What are ES modules, top-level await and tree shaking?

> Explain the concept of Top-Level Await.
> Explain tree shaking and how it affects your code.
> Module resolution in ESM
> How does ECMAScript define execution order

ES modules (`import`/`export`) are static: the bundler sees the whole dependency graph without running it. That makes **tree shaking** possible: exports nobody imports are dropped from the bundle. **Top-level await** lets a module `await` at the top level; modules that import it wait until it finishes.

```js
// config.js
export const config = await fetch("/config.json").then((r) => r.json());

// app.js: runs only after config.js has resolved
import { config } from "./config.js";
```

### In plain words

`import`/`export` are static, so the bundler can see what's actually used and drop the rest; that's tree shaking. Top-level await lets a module wait before anyone can import it.

### Go deeper

- Tree shaking needs ESM (not CommonJS `require`) and side-effect-free modules. Mark packages with `"sideEffects": false`, import named exports, and avoid barrel files that re-export huge libraries.
- ESM loads in three phases: *construction* (fetch and parse the graph), *instantiation* (link live bindings) and *evaluation* (depth-first, post-order: dependencies run before the modules that import them, each once).
- Top-level await blocks its importers, so a slow one delays the whole app. Use it for genuine prerequisites only.
