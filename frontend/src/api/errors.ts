import axios from 'axios';

export const getErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    const fieldErrors = error.response?.data?.errors;

    if (fieldErrors) {
      const firstError = Object.values(fieldErrors).flat()[0];

      if (typeof firstError === 'string') {
        return firstError;
      }
    }

    const message = error.response?.data?.message;

    if (typeof message === 'string') {
      return message;
    }
  }

  return 'Something went wrong';
};
