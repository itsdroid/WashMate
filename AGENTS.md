Implement this feature using the existing WashMate project structure.

Follow the coding guidelines in AGENTS.md strictly.

I am learning full-stack development, so write the implementation in a way that a beginner can understand and explain line by line.

Before writing code:
- Inspect the existing implementation.
- Understand how the frontend, backend and database currently work.
- Identify the minimum files that need changes.

Use straightforward JavaScript logic. Avoid unnecessary abstractions, advanced patterns, clever one-liners and overengineering.

Do not add comments to the code.

Do not introduce new libraries or architectural patterns unless absolutely necessary.

Preserve all existing functionality and UI.

After implementation, explain the important code line by line in simple language. Also explain how the request and response flow works.

If something can be implemented simply, do not make it complicated just to make it look professional.

Do not make unrelated changes.



## Exta instructions 

# WashMate – Development Guidelines

## 1. Coding Philosophy

Write code as if an experienced developer is teaching a beginner.

The code must be:
- Simple, readable and easy to understand.
- Straightforward, with clear execution flow.
- Easy to debug and modify.
- Written using basic JavaScript and React concepts.
- Practical and functional without unnecessary complexity.

**Think like a beginner writing clean code, not like an architect designing an enterprise application.**

## 2. Avoid Overengineering

Do NOT introduce unnecessary:
- Abstractions and architectural layers.
- Custom hooks when normal React hooks are sufficient.
- Utility functions for simple one-time operations.
- Design patterns and complex programming techniques.
- Multiple files for logic that can reasonably stay together.
- Third-party libraries when native JavaScript or existing dependencies work.
- Complex asynchronous logic.
- Unnecessary state management libraries.
- Generic reusable systems for features that are only used once.

Do not introduce controllers, services, repositories, factories or dependency injection unless explicitly requested or genuinely necessary.

## 3. Backend Guidelines

Use:
- Node.js
- Express
- MongoDB
- Mongoose
- JavaScript ES Modules.

Keep backend logic straightforward.

Prefer:
- `async/await`
- `try/catch`
- `req.body`
- `req.params`
- `req.query`
- Basic Mongoose methods such as `find()`, `findOne()`, `create()`, `findById()`, `findOneAndUpdate()` and `findOneAndDelete()`.

Keep related route logic inside its route file unless there is a real reason to separate it.

Do not introduce complicated data transformations or nested asynchronous operations unnecessarily.

## 4. Frontend Guidelines

Use React with JSX and JavaScript.

Prefer:
- `useState`
- `useEffect`
- Simple event handlers
- Separate API functions using Axios
- Straightforward conditional rendering
- Simple array methods such as `map`, `filter` and `reduce`.

Do not introduce TanStack Query, Redux, Zustand, Context API or other state management solutions unless explicitly requested or required.

Keep API requests in the existing services folder.

## 5. Code Readability

Write code that a beginner learning JavaScript, React, Express and MongoDB can understand line by line.

Avoid:
- Clever one-liners.
- Deeply nested ternary operators.
- Unnecessary destructuring.
- Complex callbacks.
- Unnecessary use of `Promise.all`.
- Cryptic variable names.
- Multiple operations packed into one line.

Prefer explicit variables and simple sequential execution.

Do not add code comments unless explicitly requested. Make the code self-explanatory through meaningful variable and function names.

## 6. Preserve Existing Project

Before modifying anything:
1. Inspect the existing project structure.
2. Understand the existing implementation.
3. Reuse existing dependencies and patterns.
4. Avoid modifying unrelated files.
5. Do not rewrite working code unnecessarily.

Never replace existing functionality just to introduce a different architecture.

Preserve the existing UI, styling, routes and component structure unless the task specifically requests changes.

## 7. Correctness and Security

Simplicity does not mean ignoring:
- Input validation.
- Authentication and authorization.
- Proper HTTP status codes.
- Error handling.
- Database consistency.
- Multi-tenant data isolation.

Never trust business IDs or ownership information supplied directly by the frontend. Use authenticated user information for tenant-scoped operations.

Use the simplest implementation that handles the required cases correctly.

## 8. Before Finishing a Task

After implementing a feature:
1. Check that the code works with the existing project.
2. Check imports and exports.
3. Check API endpoints and request/response structures.
4. Check for unnecessary complexity.
5. Remove unused code and dependencies introduced by the changes.
6. Do not modify unrelated functionality.

## 9. Final Explanation

After completing every task, explain:

- What files were changed.
- What each important function does.
- How the data flows through the application.
- Why the implementation works.
- How to test the functionality.

Explain using simple language suitable for someone learning full-stack development.

**Important:** If the implementation can be written in 15 understandable lines instead of 50 complicated lines, prefer the 15-line implementation, provided both are equally correct and secure.

Do not optimize for impressive-looking code. Optimize for understandability, maintainability and correctness.