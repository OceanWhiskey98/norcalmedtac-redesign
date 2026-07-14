export type PublicFieldError = {
  message: string;
  name: string;
};

const messageFieldPrefixes: ReadonlyArray<readonly [string, string]> = [
  ["class ", "classSlug"],
  ["first name ", "firstName"],
  ["last name ", "lastName"],
  ["full name ", "fullName"],
  ["email ", "email"],
  ["enter a valid email", "email"],
  ["phone ", "phone"],
  ["seats ", "seats"],
  ["notes ", "notes"],
  ["organization ", "organization"],
  ["group size ", "groupSize"],
  ["training interest ", "trainingInterest"],
  ["training type ", "trainingType"],
  ["preferred date range ", "preferredDateRange"],
  ["location ", "location"],
  ["message ", "message"],
];

export function matchPublicFieldError(
  message: string,
  formFieldNames: readonly string[],
): PublicFieldError | null {
  const normalizedMessage = message.trim().toLowerCase();
  const availableFields = new Set(formFieldNames);
  const match = messageFieldPrefixes.find(
    ([prefix, name]) =>
      normalizedMessage.startsWith(prefix) && availableFields.has(name),
  );

  return match ? { message, name: match[1] } : null;
}

export function focusPublicFieldError(
  form: HTMLFormElement | null,
  fieldError: PublicFieldError | null,
): void {
  if (!fieldError) return;
  const field = form?.elements.namedItem(fieldError.name);
  if (field instanceof HTMLElement) field.focus();
}
