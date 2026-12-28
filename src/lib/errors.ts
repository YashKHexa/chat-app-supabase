/** Turns an error from Supabase into something a person can act on. */
export function errorMessage(error: unknown): string {
  const { message = "", code = "" } = (error ?? {}) as {
    message?: string;
    code?: string;
  };
  if (code === "invalid_credentials") {
    return "That email and password do not match. If you have signed in with Google before, use Google.";
  }
  if (code === "user_already_exists" || code === "email_exists") {
    return "There is already an account with that email. Sign in instead.";
  }
  if (code === "weak_password")
    return "Use a password with at least 8 characters.";
  if (code === "same_password")
    return "That is already your password. Choose a different one.";
  if (code === "email_address_invalid" || code === "validation_failed") {
    return "Check the email address and try again.";
  }
  if (
    code === "over_request_rate_limit" ||
    code === "over_email_send_rate_limit"
  ) {
    return "Too many attempts. Wait a few minutes and try again.";
  }
  if (code === "captcha_failed")
    return "The security check failed. Reload the page and try again.";
  if (/fetch|network/i.test(message))
    return "Could not connect. Check your internet and try again.";
  // Raised on purpose by our own database functions, so the text is written for people.
  if (
    ["42501", "22023", "P0001", "P0002"].includes(code) &&
    !/row-level security|permission denied/.test(message)
  ) {
    return message;
  }
  return "Something went wrong. Try again.";
}
