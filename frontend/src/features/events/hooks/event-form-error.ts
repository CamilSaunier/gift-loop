import { ApiError } from "../../../lib/api-client";

/** Message shown under the event form when saving fails. */
export function toEventFormError(error: unknown): string {
  if (error instanceof ApiError && error.status === 400) {
    return "Certains champs sont invalides.";
  }
  if (error instanceof ApiError && error.status === 404) {
    return "Cet événement n'existe plus.";
  }
  return "Une erreur est survenue, réessayez plus tard.";
}
