import './post-office.css';

import { appRoutes } from 'shared/config';
import { useRef, useLayoutEffect } from 'react';

import { mountPostOffice } from './post-office';

export default function NewYear() {
  const element = useRef<HTMLDivElement>(null);
  useLayoutEffect(
    () => mountPostOffice(element.current!, appRoutes.algorithm('graph', 'mst_kruskal_with_dsu')),
    []
  );
  return <div className="cp-new-year" ref={element} />;
}
