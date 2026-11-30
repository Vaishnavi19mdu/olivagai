'use client';

import { useCallback } from 'react';
import {
  getContextualFallback,
  getRoleHintFromPathname,
  normalizeRoutePath,
  stripRolePrefix,
  useNavigation,
} from '../navigation/NavigationContext';

export {
  getContextualFallback,
  getRoleHintFromPathname,
  normalizeRoutePath,
  stripRolePrefix,
};

export function useSmartBack(explicitFallback?: string): () => void {
  const { goBack } = useNavigation();
  return useCallback(() => {
    goBack(explicitFallback);
  }, [goBack, explicitFallback]);
}
