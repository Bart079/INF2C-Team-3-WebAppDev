export const baseUrl = import.meta.env.VITE_API_URL;

if (!baseUrl) {
  throw new Error(
    "VITE_API_URL is missing. Create ClientApp/.env and restart the dev server."
  );
}

export async function errorFromResponse(response: Response): Promise<Error> {
  try {
    const problem: {
      title?: string;
      message?: string;
      detail?: string;
      errors?: Record<string, string[]>;
    } = await response.json();

    if (problem.message) {
      return new Error(problem.message);
    }

    if (problem.detail) {
      return new Error(problem.detail);
    }

    if (problem.errors) {
      const messages = Object.values(problem.errors).flat();
      if (messages.length > 0) {
        return new Error(messages.join(" "));
      }
    }

    if (problem.title) {
      return new Error(problem.title);
    }
  } catch {
    // Response bevat geen geldige JSON.
  }

  return new Error(`Request failed with status ${response.status}`);
}
