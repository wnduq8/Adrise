# API Reference — @adrise/core-greeting

## Schemas

### `greetingSchema`

Zod object schema for greeting input validation.

- `name`: `string`, min 1, max 50 characters

## Types

### `GreetingInput`

```typescript
{ name: string }
```

### `GreetingOutput`

```typescript
{ message: string; timestamp: string }
```

## Functions

### `createGreeting(input: GreetingInput): GreetingOutput`

Creates a greeting message from validated input. Returns the greeting message and an ISO timestamp.
