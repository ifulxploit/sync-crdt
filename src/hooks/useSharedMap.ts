import { useEffect, useState, useCallback } from 'react';
import { SyncDoc } from '../core/SyncDoc';
import * as Y from 'yjs';

export const useSharedMap = (
  doc: SyncDoc | null,
  mapName: string
): [Y.Map<any> | null, (key: string, value: any) => void, (key: string) => void] => {
  const [sharedMap, setSharedMap] = useState<Y.Map<any> | null>(null);

  useEffect(() => {
    if (!doc) return;

    const map = doc.getMap(mapName);
    setSharedMap(map);

    const observer = () => {
      setSharedMap(map);
    };

    map.observe(observer);

    return () => {
      map.unobserve(observer);
    };
  }, [doc, mapName]);

  const setValue = useCallback((key: string, value: any) => {
    if (sharedMap) {
      sharedMap.set(key, value);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sharedMap]);

  const deleteValue = useCallback((key: string) => {
    if (sharedMap) {
      sharedMap.delete(key);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sharedMap]);

  return [sharedMap, setValue, deleteValue];
};