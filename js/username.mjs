// Public account handles are normalized to lowercase by the account service.
export const isLeyraUsername = value => typeof value === 'string' && /^[a-z0-9][a-z0-9_.-]{2,23}$/.test(value);
