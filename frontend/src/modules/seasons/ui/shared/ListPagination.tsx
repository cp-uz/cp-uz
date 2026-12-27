import { useEffect } from 'react';
import { useSearchParams, Link as RouterLink } from 'react-router';

import Pagination from '@mui/material/Pagination';
import PaginationItem from '@mui/material/PaginationItem';

import { listParams } from './list-search';

type Props = {
  label: string;
  count: number;
  page: number;
  header: React.RefObject<HTMLElement | null>;
};

const pageParam = (page: number) => (page > 1 ? String(page) : null);

export function ListPagination({ label, count, page, header }: Props) {
  const [params, setParams] = useSearchParams();

  // The parent mounts the pager only after the list has loaded.
  useEffect(() => {
    if (params.get('page') !== pageParam(page) || params.getAll('page').length > 1) {
      setParams(listParams(params, { page: pageParam(page) }), {
        replace: true,
        preventScrollReset: true,
      });
    }
  }, [page, params, setParams]);

  if (count <= 1) return null;

  return (
    <Pagination
      page={page}
      count={count}
      siblingCount={0}
      color="primary"
      aria-label={label}
      getItemAriaLabel={(type, number) =>
        type === 'page' ? `${number}-sahifa` : type === 'next' ? 'Keyingi sahifa' : 'Oldingi sahifa'
      }
      renderItem={(item) => {
        if (item.disabled || !item.page || item.selected) return <PaginationItem {...item} />;
        const next = listParams(params, { page: pageParam(item.page), team: null });
        return (
          <PaginationItem
            {...item}
            component={RouterLink}
            to={{ search: next.toString() }}
            preventScrollReset
            onClick={(event) => {
              if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
              header.current?.focus({ preventScroll: true });
              header.current?.scrollIntoView({ block: 'start', behavior: 'instant' });
            }}
          />
        );
      }}
      sx={{ mt: 3, '& ul': { justifyContent: 'center' } }}
    />
  );
}
