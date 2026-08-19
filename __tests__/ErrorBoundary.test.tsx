import React from 'react';
import renderer, { act } from 'react-test-renderer';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';

function ThrowingComponent() {
  throw new Error('Test error');
}

function OKComponent() {
  return null;
}

describe('ErrorBoundary', () => {
  const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});

  afterAll(() => {
    consoleSpy.mockRestore();
  });

  it('renders children when no error', () => {
    const tree = renderer.create(
      <ErrorBoundary>
        <OKComponent />
      </ErrorBoundary>
    );
    expect(tree.toJSON()).toBeNull();
  });

  it('renders fallback UI when child throws', () => {
    const tree = renderer.create(
      <ErrorBoundary>
        <ThrowingComponent />
      </ErrorBoundary>
    );

    const json = tree.toJSON() as any;
    expect(json).toBeTruthy();
  });

  it('renders custom fallback when provided', () => {
    const CustomFallback = () => <></>;
    const tree = renderer.create(
      <ErrorBoundary fallback={<CustomFallback />}>
        <ThrowingComponent />
      </ErrorBoundary>
    );
    expect(tree.toJSON()).toBeTruthy();
  });
});
