import axios from 'axios';

export type ApiError = {
  message: string;
  code?: string;
  fieldErrors: Record<string, string>;
  retryAfter?: number;
  resendIn?: number;
  demoCode?: string;
};

const FALLBACK = 'Something went wrong. Try again';

export const parseApiError = (error: unknown): ApiError => {
  if (!axios.isAxiosError(error)) {
    return { message: FALLBACK, fieldErrors: {} };
  }

  if (!error.response) {
    return {
      message:
        error.code === 'ECONNABORTED'
          ? 'The server took too long to respond. Try again'
          : 'Cannot reach the server. Check your connection and try again',
      code: 'NETWORK',
      fieldErrors: {}
    };
  }

  const data = error.response.data;
  const fieldErrors: Record<string, string> = {};

  if (data && typeof data.errors === 'object' && data.errors !== null) {
    for (const [field, messages] of Object.entries(data.errors)) {
      if (Array.isArray(messages) && typeof messages[0] === 'string') {
        fieldErrors[field] = messages[0];
      }
    }
  }

  const formError = Array.isArray(data?.formErrors) ? data.formErrors[0] : undefined;
  const firstField = Object.values(fieldErrors)[0];
  const serverMessage = typeof data?.message === 'string' ? data.message : undefined;

  const message =
    typeof formError === 'string'
      ? formError
      : firstField ?? serverMessage ?? (error.response.status >= 500 ? 'Server error. Try again in a moment' : FALLBACK);

  return {
    message,
    code: typeof data?.code === 'string' ? data.code : undefined,
    fieldErrors,
    retryAfter: typeof data?.retryAfter === 'number' ? data.retryAfter : undefined,
    resendIn: typeof data?.resendIn === 'number' ? data.resendIn : undefined,
    demoCode: typeof data?.demoCode === 'string' ? data.demoCode : undefined
  };
};

export const getErrorMessage = (error: unknown): string => parseApiError(error).message;
