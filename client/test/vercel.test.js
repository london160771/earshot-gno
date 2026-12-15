import { describe, expect, it } from 'vitest';
import clientConfig from '../vercel.json';
import rootConfig from '../../vercel.json';

describe('Vercel config works with Root Directory at the repo root or at client/', () => {
  it('builds the same app with the same headers either way', () => {
    expect(rootConfig.outputDirectory).toBe('client/dist');
    expect(clientConfig.outputDirectory).toBe('dist');
    expect({ ...clientConfig, outputDirectory: '' }).toEqual({
      ...rootConfig,
      outputDirectory: '',
    });
    expect(rootConfig.buildCommand).toBe('npm run build');
  });
});
