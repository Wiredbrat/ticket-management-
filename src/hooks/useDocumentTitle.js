import { useEffect } from 'react';

import { appName } from '../config';

export default function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} · ${appName}` : appName;
  }, [title]);
}
