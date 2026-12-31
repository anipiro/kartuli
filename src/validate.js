export const assertText = (functionName, parameterName, value) => {
  if (typeof value !== 'string') {
    throw new TypeError(
      `${functionName}: ${parameterName} must be a string`
    );
  }
};