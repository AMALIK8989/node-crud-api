export function validateUser({ name, email, pass }) {
  const errors = {};

  if (!name || name.length < 3)
    errors.name = "Name must be at least 3 characters long.";

  if (!email || !email.includes("@"))
    errors.email = "Email must be valid.";

  if (!pass || pass.length < 6)
    errors.pass = "Password must be at least 6 characters.";

  return errors;
}
