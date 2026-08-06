import type { ShortUrl } from './api';

// phases are mutually exclusive, so one field instead of a tangle of booleans
export type SubmitState =
  | { phase: 'idle' }
  | { phase: 'submitting' }
  | { phase: 'created'; slug: string; copied: boolean }
  | { phase: 'failed'; message: string };

export interface FormState {
  url: string;
  customSlug: string;
  submit: SubmitState;
}

export type FormEvent =
  | { type: 'url_changed'; value: string }
  | { type: 'slug_changed'; value: string }
  | { type: 'submit_started' }
  | { type: 'submit_succeeded'; created: ShortUrl }
  | { type: 'submit_failed'; message: string }
  | { type: 'link_copied' };

export const initialState: FormState = { url: '', customSlug: '', submit: { phase: 'idle' } };

export function reduce(state: FormState, event: FormEvent): FormState {
  switch (event.type) {
    case 'url_changed':
      return { ...state, url: event.value };
    case 'slug_changed':
      return { ...state, customSlug: event.value };
    case 'submit_started':
      // a submit while one is in flight is not a transition
      return state.submit.phase === 'submitting'
        ? state
        : { ...state, submit: { phase: 'submitting' } };
    case 'submit_succeeded':
      // only success clears the inputs: a rejected url stays put to be fixed
      return {
        url: '',
        customSlug: '',
        submit: { phase: 'created', slug: event.created.slug, copied: false },
      };
    case 'submit_failed':
      return { ...state, submit: { phase: 'failed', message: event.message } };
    case 'link_copied':
      return state.submit.phase === 'created'
        ? { ...state, submit: { ...state.submit, copied: true } }
        : state;
    default:
      return unreachable(event);
  }
}

// the compiler rejects this call while any event above is unhandled
function unreachable(event: never): never {
  throw new Error(`unhandled event: ${JSON.stringify(event)}`);
}
