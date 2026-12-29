---
name: react-state-handling
description: "Decide what React state to store, which component owns it, and when it resets. Use when adding or restructuring state, choosing between props, context and a reducer, or fixing state that is stale, duplicated or resets by surprise."
---

# React state handling

Store the least state that works, with one owner for each concept.

## When to change approach

- The same props pass through 3 or more levels: consider context, split by concern.
- 4 or more related actions change one state object: consider `useReducer`, and keep `useState` while each update stays simple. When distant components also need it, pair the reducer with context.
- A value is stale or wrong after a toggle or switch: check the component's identity and its `key` first.

## Done when

- Every stored value is one that can't be worked out from the others.
- Each concept has one owner, the closest parent of everything that uses it.
- What resets and what persists is deliberate, and a test shows it.
- Tests cover the main transitions.
- The pull request says who owns new shared state, and why.

## React docs

- [Choosing the state structure](https://react.dev/learn/choosing-the-state-structure)
- [Sharing state between components](https://react.dev/learn/sharing-state-between-components)
- [Preserving and resetting state](https://react.dev/learn/preserving-and-resetting-state)
- [Passing data deeply with context](https://react.dev/learn/passing-data-deeply-with-context)
- [Scaling up with reducer and context](https://react.dev/learn/scaling-up-with-reducer-and-context)
