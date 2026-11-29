// Turns an API error into { fields: { email: "..." }, general: "..." } for the forms.
export function extractErrors(error) {
  const result = { fields: {}, general: "" };

  if (!error.response) {
    result.general = "Cannot reach the server. Check your connection and try again.";
    return result;
  }
  if (error.response.status === 429) {
    result.general = "Too many attempts. Please wait a while and try again.";
    return result;
  }

  const data = error.response.data;
  if (data && typeof data === "object") {
    for (const [key, value] of Object.entries(data)) {
      const message = Array.isArray(value) ? value.join(" ") : String(value);
      if (key === "detail" || key === "non_field_errors") {
        result.general = message;
      } else {
        result.fields[key] = message;
      }
    }
  }

  if (!result.general && Object.keys(result.fields).length === 0) {
    result.general = "Something went wrong. Please try again.";
  }
  return result;
}