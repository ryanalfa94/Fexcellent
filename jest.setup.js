// Stub the Expo winter runtime global that requires native module scope
Object.defineProperty(globalThis, '__ExpoImportMetaRegistry', {
  get: () => undefined,
  configurable: true,
});

// Stub React Native's NativeModules before anything else loads
jest.mock('react-native', () => {
  const rn = jest.requireActual('react-native');
  return rn;
});
