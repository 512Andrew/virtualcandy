// Matches the HTML email input syntax; this checks format, not mailbox ownership.
const emailSyntax =
  /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)*$/;

export function validateInquiryContact(data: FormData) {
  const name = String(data.get("name") ?? "").trim();
  const email = String(data.get("email") ?? "").trim();
  return {
    name,
    email,
    errors: {
      name: !name
        ? "Please enter your name."
        : name.length > 100
          ? "Please use 100 characters or fewer for your name."
          : "",
      email: !email
        ? "Please enter your email address."
        : email.length > 200 || !emailSyntax.test(email)
          ? "Please enter a valid email address."
          : "",
    },
  };
}
