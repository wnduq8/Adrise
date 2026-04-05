# API Reference — @adrise/ui-greeting

## Components

### `GreetingDisplay`

Displays a greeting message with formatted timestamp.

**Props:**
- `greeting: GreetingOutput` — the greeting data to display

### `GreetingForm`

Form for entering a greeting name with Zod validation.

**Props:**
- `onSubmit: (data: GreetingInput) => void` — callback when form is submitted
- `isLoading?: boolean` — disables the submit button when true
