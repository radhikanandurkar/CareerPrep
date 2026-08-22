// Escapes regex special characters so user-supplied search/filter text is
// always treated as a literal string when built into a MongoDB $regex.
// Without this, a crafted query param (e.g. a pathological alternation
// pattern) passed straight into `new RegExp()` can cause catastrophic
// backtracking (ReDoS) on these public, unauthenticated list endpoints.
export const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
