export const isText = (value, max) => typeof value === "string" && value.trim() !== "" && value.length <= max;
export const isDate = (value) => /^\d{4}-\d{2}-\d{2}$/.test(value);
