// src/lib/formValidation.ts
// Contact Form 7 style messages (same wording as the WP site)
export const REQUIRED = "Please fill out this field.";
export const BAD_EMAIL = "Please enter an email address.";
export const FORM_ERROR = "One or more fields have an error. Please check and try again.";

export type Errors = Record<string, string>;

export const checkRequired = (value: string) => (value.trim() ? "" : REQUIRED);
export const checkEmail = (value: string) => (!value.trim() ? REQUIRED : /^\S+@\S+\.\S+$/.test(value.trim()) ? "" : BAD_EMAIL);
