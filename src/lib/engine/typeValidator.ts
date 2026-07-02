export function canConnect(outputType: string, inputType: string): boolean {
  if (outputType === 'any' || inputType === 'any') return true;
  return outputType === inputType;
}
