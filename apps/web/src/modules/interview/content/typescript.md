## What is the difference between interface and type?

> TypeScript: interface vs type

Both describe object shapes, and for most code either works. Differences:

- `interface` can be **reopened** (declaration merging) and extended with `extends`. Good for public APIs that others augment.
- `type` can describe **anything**: unions, tuples, primitives, mapped and conditional types.

```ts
interface Member { id: string; name: string }
interface Member { role: "admin" | "member" } // merged into one Member

type Status = "todo" | "done";                 // only `type` can do unions
type WithTimestamps<T> = T & { createdAt: Date };
```

A common rule: `interface` for object shapes and classes, `type` for everything else. Being consistent matters more than the choice.

### Go deeper

`interface extends` reports conflicting properties as an error, while `&` intersections silently create `never` for conflicting fields. Interfaces are also cached by name in the compiler, which can be faster in very large codebases.

## What is the difference between any and unknown?

> TypeScript: any vs unknown

`any` turns type checking **off**: you can do anything with it, and it spreads silently. `unknown` means "could be anything, prove it first": you must narrow it before using it. Use `unknown` for untrusted data (API responses, `JSON.parse`, `catch (e)`).

```ts
function parse(json: string): unknown {
  return JSON.parse(json);
}

const data = parse(text);
data.name;                       // error: 'data' is of type 'unknown'
if (typeof data === "object" && data && "name" in data) {
  data.name;                     // ok after narrowing
}
const user = UserSchema.parse(data); // or validate with zod
```

### Go deeper

`never` is the opposite: no value fits. It's useful for exhaustive checks: `const _exhaustive: never = status` in a switch's `default` fails to compile when a new union member is added. Turn on `noImplicitAny` and `useUnknownInCatchVariables` (both part of `strict`).

## What are generics?

> TypeScript: Generics

Generics are type parameters: they let a function, type or component work with many types while keeping the link between input and output.

```ts
function first<T>(items: T[]): T | undefined {
  return items[0];
}
first([1, 2]);      // number | undefined
first(["a", "b"]);  // string | undefined

// Constraints: T must have an id
function byId<T extends { id: string }>(items: T[], id: string) {
  return items.find((item) => item.id === id);
}

type ApiResponse<T> = { data: T; error: null } | { data: null; error: string };
```

### Go deeper

Don't add a generic that appears only once; `function log<T>(x: T)` is just `(x: unknown)`. Use `const` type parameters (`<const T>`) to infer literal types, and default type arguments (`<T = string>`) for convenience.

## What are enums, and what are the alternatives?

> TypeScript: Enums

An `enum` is a named set of constants, and unlike most TypeScript features it **exists at runtime** as an object. Numeric enums accept any number, and they don't tree-shake well. Many teams prefer a union of string literals, or a `const` object with `as const`, which work with plain JavaScript and erasable-syntax tooling.

```ts
enum Role { Admin = "admin", Member = "member" }   // runtime object

type Role2 = "admin" | "member";                    // type only, zero runtime

const ROLES = { Admin: "admin", Member: "member" } as const;
type Role3 = (typeof ROLES)[keyof typeof ROLES];    // "admin" | "member"
```

### Go deeper

`const enum` is inlined at compile time but breaks with `isolatedModules` (Babel, SWC, esbuild). Node's built-in type stripping and `erasableSyntaxOnly` reject enums entirely, which is a strong reason to use unions now.

## Which utility types do you use?

> TypeScript: Utility Types

The built-in ones I reach for most:

- `Partial<T>` makes all properties optional, `Required<T>` makes all required.
- `Pick<T, K>` and `Omit<T, K>` keep or drop some properties.
- `Record<K, V>` is an object with keys `K` and values `V`.
- `Readonly<T>` makes properties read-only.
- `ReturnType<F>`, `Parameters<F>` and `Awaited<P>` take types from functions and promises.
- `NonNullable<T>`, `Exclude<U, X>` and `Extract<U, X>` work on unions.

```ts
type Task = { id: string; title: string; done: boolean };
type NewTask = Omit<Task, "id">;
type TaskPatch = Partial<Pick<Task, "title" | "done">>;
type ByStatus = Record<"todo" | "done", Task[]>;
type Loaded = Awaited<ReturnType<typeof fetchTasks>>;
```

### Go deeper

They're built on mapped and conditional types, so you can write your own:

```ts
type Mutable<T> = { -readonly [K in keyof T]: T[K] };
type ElementOf<T> = T extends readonly (infer U)[] ? U : never;
```

## How do optional properties work?

> TypeScript: Optional Properties

`?` marks a property that may be missing. Its type becomes `T | undefined`, so you must handle that case (optional chaining `?.`, `??`, or a check).

```ts
type Fill = { litres: number; note?: string };

function describe(fill: Fill) {
  return fill.note?.trim() ?? "No note";
}
```

### Go deeper

"Missing" and "present but `undefined`" are different. With `exactOptionalPropertyTypes`, `{ note: undefined }` isn't allowed for `note?: string`; you'd write `note?: string | undefined` to allow it. That matters for `PATCH` payloads, where "not sent" and "cleared" mean different things.
