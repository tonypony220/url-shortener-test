// A branded string cannot be produced by assignment — only by the parser that owns the brand.
// That is what stops create(slug, longUrl) from compiling when the arguments are swapped.
declare const brand: unique symbol;

export type Brand<T extends string> = { readonly [brand]: T };
