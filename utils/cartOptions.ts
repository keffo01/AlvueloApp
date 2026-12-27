export const formatCartOptionValue = (value: unknown): string => {
  if (!Array.isArray(value)) return String(value ?? '');

  return value
    .map(option => {
      if (typeof option === 'string') return option;
      if (
        typeof option === 'object' &&
        option !== null &&
        'name' in option &&
        typeof option.name === 'string'
      ) {
        return option.name;
      }
      return String(option);
    })
    .join(', ');
};
