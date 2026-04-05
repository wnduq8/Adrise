# API Reference — @adrise/trpc-greeting

## Router: `greetingRouter`

### `greeting.hello` (query)

Returns a default greeting for "World".

**Response:** `GreetingOutput`

### `greeting.greet` (query)

Returns a greeting for the given name.

**Input:** `GreetingInput` (`{ name: string }`)
**Response:** `GreetingOutput`
