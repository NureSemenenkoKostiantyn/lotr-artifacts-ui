import { useLocation, useNavigate } from 'react-router-dom';
import useLocationSearch from 'misc/hooks/useLocationSearch';
import { useCallback } from 'react';

function useChangePage() {
  const locationSearch = useLocationSearch();
  const location = useLocation();
  const navigate = useNavigate();

  return useCallback(
    ({ locationSearch: inputLocationSearch, pathname, replace = false }) => {
      navigate(
        {
          pathname: pathname || location.pathname,
          search: `?${new URLSearchParams(
            inputLocationSearch || locationSearch
          ).toString()}`,
        },
        { replace }
      );
    },
    [navigate, location.pathname, locationSearch]
  );
}

export default useChangePage;
