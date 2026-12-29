import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { mergeUrlState } from '../utils/urlManager';
import { NavigationProvider, useNavigation } from './NavigationContext';

beforeEach(() => {
  window.history.replaceState({}, '', '/?tab=playerSelection');
});

describe('NavigationProvider', () => {
  it('preserves the game details tab when the URL changes', () => {
    renderHook(() => useNavigation(), { wrapper: NavigationProvider });

    act(() => {
      mergeUrlState({ tab: 'gameDetails' }, 'push');
    });

    expect(new URLSearchParams(window.location.search).get('tab')).toBe('gameDetails');
  });
});