import Alert from '@mui/material/Alert';
import Pagination from '@mui/material/Pagination';
import Snackbar from '@mui/material/Snackbar';
import Button from 'components/Button';
import Card from 'components/Card';
import CardContent from 'components/CardContent';
import CardTitle from 'components/CardTitle';
import Dialog from 'components/Dialog';
import Hover from 'components/Hover';
import IconButton from 'components/IconButton';
import IconAdd from 'components/icons/Add';
import IconDelete from 'components/icons/Delete';
import IconFilter from 'components/icons/Filter';
import Loading from 'components/Loading';
import MenuItem from 'components/MenuItem';
import Select from 'components/Select';
import TextField from 'components/TextField';
import Typography from 'components/Typography';
import pagesURLs from 'constants/pagesURLs';
import * as pages from 'constants/pages';
import useChangePage from 'misc/hooks/useChangePage';
import useLocationSearch from 'misc/hooks/useLocationSearch';
import useTheme from 'misc/hooks/useTheme';
import { deleteArtifact, getArtifactsList } from 'misc/api/artifacts';
import { getCreators } from 'misc/api/creators';
import { createUseStyles } from 'react-jss';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useIntl } from 'react-intl';

const getClasses = createUseStyles((theme) => ({
  actions: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: `${theme.spacing(1)}px`,
    justifyContent: 'flex-end',
  },
  filters: {
    display: 'flex',
    flexDirection: 'column',
    gap: `${theme.spacing(2)}px`,
  },
  filtersGrid: {
    display: 'grid',
    gap: `${theme.spacing(2)}px`,
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
  },
  filterField: {
    display: 'flex',
    flexDirection: 'column',
    gap: `${theme.spacing(0.5)}px`,
  },
  filterActions: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: `${theme.spacing(1)}px`,
    justifyContent: 'flex-end',
  },
  header: {
    alignItems: 'center',
    display: 'flex',
    flexDirection: 'column',
    gap: `${theme.spacing(1)}px`,
    marginBottom: `${theme.spacing(2)}px`,
    width: '100%',
    '@media (min-width: 768px)': {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
  },
  headerActions: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: `${theme.spacing(1)}px`,
  },
  list: {
    display: 'flex',
    flexDirection: 'column',
    gap: `${theme.spacing(1)}px`,
  },
  listItem: {
    alignItems: 'center',
    display: 'flex',
    justifyContent: 'space-between',
    padding: `${theme.spacing(1)}px ${theme.spacing(2)}px`,
    width: '100%',
  },
  listItemInfo: {
    display: 'flex',
    flexDirection: 'column',
    gap: `${theme.spacing(0.5)}px`,
  },
  listItemMeta: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: `${theme.spacing(1.5)}px`,
  },
  deleteAction: {
    opacity: 0,
    transition: 'opacity 0.2s ease-out',
  },
  deleteActionVisible: {
    opacity: 1,
  },
  pagination: {
    display: 'flex',
    justifyContent: 'flex-end',
    marginTop: `${theme.spacing(2)}px`,
  },
  dialogContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: `${theme.spacing(2)}px`,
    padding: `${theme.spacing(2)}px`,
  },
}));






const defaultPagination = {
  page: 0,
  size: 10,
};





const sanitizeSearchParams = (params) => Object.entries(params).reduce((acc, [key, value]) => {
  if (value !== undefined && value !== null && value !== '') {
    acc[key] = value;
  }
  return acc;
}, {});

const toNumber = (value) => {
  if (value === undefined || value === null || value === '') {
    return undefined;
  }
  const parsed = Number(value);
  return Number.isNaN(parsed) ? undefined : parsed;
};

const buildFiltersFromSearch = (search) => ({
  creatorId: search.creatorId !== undefined ? search.creatorId : '',
  origin: search.origin || '',
  powerFrom: search.powerFrom || '',
  powerTo: search.powerTo || '',
  yearFrom: search.yearFrom || '',
  yearTo: search.yearTo || '',
});

const normalizeSearch = (search) => ({
  creatorId: search.creatorId !== undefined
    ? toNumber(search.creatorId)
    : undefined,
  lang: search.lang,
  origin: search.origin || '',
  page: Number.isNaN(Number(search.page))
    ? defaultPagination.page
    : Math.max(Number(search.page), 0),
  powerFrom: toNumber(search.powerFrom),
  powerTo: toNumber(search.powerTo),
  size: Number.isNaN(Number(search.size))
    ? defaultPagination.size
    : Math.max(Number(search.size), 1),
  yearFrom: toNumber(search.yearFrom),
  yearTo: toNumber(search.yearTo),
});

const getErrorMessage = (error, formatMessage) => {
  if (Array.isArray(error) && error.length) {
    return error[0]?.description || error[0]?.detail;
  }
  if (typeof error === 'string') {
    return error;
  }
  if (error?.detail) {
    return error.detail;
  }
  return formatMessage({ id: 'delete.error' });
};

function ArtifactsList() {
  const { formatMessage } = useIntl();
  const { theme } = useTheme();
  const classes = getClasses({ theme });
  const changePage = useChangePage();
  const locationSearch = useLocationSearch();

  const normalizedSearch = useMemo(
    () => normalizeSearch(locationSearch),
    [locationSearch],
  );

  const persistedSearch = useMemo(
    () => sanitizeSearchParams({
      ...locationSearch,
    }),
    [locationSearch],
  );

  const [creators, setCreators] = useState([]);
  const [filtersState, setFiltersState] = useState(
    buildFiltersFromSearch(locationSearch),
  );
  const [hoveredId, setHoveredId] = useState(null);
  const [isFiltersOpened, setIsFiltersOpened] = useState(false);
  const [listState, setListState] = useState({
    error: '',
    isLoading: false,
    items: [],
    totalPages: 0,
  });
  const [deleteState, setDeleteState] = useState({
    artifact: null,
    error: '',
    isSubmitting: false,
  });
  const [notification, setNotification] = useState('');

  const pagesCount = useMemo(
    () => Math.max(listState.totalPages || 0, 1),
    [listState.totalPages],
  );

  const currentPage = useMemo(
    () => Math.min(normalizedSearch.page + 1, pagesCount),
    [normalizedSearch.page, pagesCount],
  );

  useEffect(() => {
    setFiltersState(buildFiltersFromSearch(locationSearch));
  }, [locationSearch]);

  const fetchCreatorsList = useCallback(() => {
    getCreators().then(setCreators).catch(() => setCreators([]));
  }, []);

  useEffect(() => {
    fetchCreatorsList();
  }, [fetchCreatorsList]);

  const fetchArtifacts = useCallback(() => {
    setListState(prevState => ({
      ...prevState,
      error: '',
      isLoading: true,
    }));
    const payload = sanitizeSearchParams({
      creatorId: normalizedSearch.creatorId,
      origin: normalizedSearch.origin,
      page: normalizedSearch.page,
      powerFrom: normalizedSearch.powerFrom,
      powerTo: normalizedSearch.powerTo,
      size: normalizedSearch.size,
      yearFrom: normalizedSearch.yearFrom,
      yearTo: normalizedSearch.yearTo,
    });

    getArtifactsList(payload)
      .then((response = {}) => {
        const totalPages = response.totalPages || 0;
        if (normalizedSearch.page >= totalPages && totalPages > 0) {
          const updatedSearch = sanitizeSearchParams({
            ...locationSearch,
            page: totalPages - 1,
          });
          changePage({
            pathname: pagesURLs[pages.artifacts],
            locationSearch: updatedSearch,
            replace: true,
          });
          return;
        }
        setListState({
          error: '',
          isLoading: false,
          items: response.list || [],
          totalPages,
        });
      })
      .catch(() => setListState(prevState => ({
        ...prevState,
        error: formatMessage({ id: 'loadError' }),
        isLoading: false,
      })));
  }, [changePage, formatMessage, locationSearch, normalizedSearch]);

  useEffect(() => {
    fetchArtifacts();
  }, [fetchArtifacts]);

  const onApplyFilters = () => {
    const nextSearch = sanitizeSearchParams({
      ...filtersState,
      lang: locationSearch.lang,
      page: 0,
      size: normalizedSearch.size,
    });
    changePage({
      pathname: pagesURLs[pages.artifacts],
      locationSearch: nextSearch,
    });
  };

  const onClearFilters = () => {
    const nextSearch = sanitizeSearchParams({
      lang: locationSearch.lang,
      page: 0,
      size: normalizedSearch.size,
    });
    setFiltersState(buildFiltersFromSearch(nextSearch));
    changePage({
      pathname: pagesURLs[pages.artifacts],
      locationSearch: nextSearch,
    });
  };

  const onChangePage = (_, page) => {
    const nextSearch = sanitizeSearchParams({
      ...locationSearch,
      page: page - 1,
      size: normalizedSearch.size,
    });
    changePage({
      pathname: pagesURLs[pages.artifacts],
      locationSearch: nextSearch,
    });
  };

  const onDeleteArtifact = () => {
    if (!deleteState.artifact) {
      return;
    }
    setDeleteState(prevState => ({
      ...prevState,
      error: '',
      isSubmitting: true,
    }));
    deleteArtifact(deleteState.artifact.id)
      .then(() => {
        setNotification(formatMessage({ id: 'delete.success' }));
        setDeleteState({
          artifact: null,
          error: '',
          isSubmitting: false,
        });
        fetchArtifacts();
      })
      .catch((error) => setDeleteState(prevState => ({
        ...prevState,
        error: getErrorMessage(error, formatMessage),
        isSubmitting: false,
      })));
  };

  const getCreatorName = (creatorId) => creators
    .find(creator => String(creator.id) === String(creatorId))?.name;

  const onGoToDetails = (artifactId) => changePage({
    locationSearch: persistedSearch,
    pathname: pagesURLs[pages.artifactDetails].replace(':artifactId', artifactId),
  });

  const onAddArtifact = () => changePage({
    locationSearch: persistedSearch,
    pathname: pagesURLs[pages.artifactDetails].replace(':artifactId', 'new'),
  });


  
  return (
    <div>
      <div className={classes.header}>
        <div>
          <Typography variant="title">
            {formatMessage({ id: 'title' })}
          </Typography>
        </div>
        <div className={classes.headerActions}>
          <Button
            onClick={() => setIsFiltersOpened(!isFiltersOpened)}
            startIcon={<IconFilter size={20} />}
          >
            <Typography>
              {formatMessage({ id: 'button.filter' })}
            </Typography>
          </Button>
          <Button
            colorVariant="primary"
            onClick={onAddArtifact}
            startIcon={<IconAdd size={20} />}
            variant="primary"
          >
            <Typography color="inherit">
              {formatMessage({ id: 'button.add' })}
            </Typography>
          </Button>
        </div>
      </div>

      {isFiltersOpened && (
        <Card>
          <CardTitle>
            <Typography variant="subtitle">
              {formatMessage({ id: 'filters.title' })}
            </Typography>
          </CardTitle>
          <CardContent>
            <div className={classes.filters}>
              <div className={classes.filtersGrid}>
                <div className={classes.filterField}>
                  <Typography variant="caption">
                    {formatMessage({ id: 'filters.origin' })}
                  </Typography>
                  <TextField
                    label=""
                    onChange={({ target }) => setFiltersState({
                      ...filtersState,
                      origin: target.value,
                    })}
                    value={filtersState.origin}
                  />
                </div>
                <div className={classes.filterField}>
                  <Typography variant="caption">
                    {formatMessage({ id: 'filters.creator' })}
                  </Typography>
                  <Select
                    fullWidth
                    onChange={({ target }) => setFiltersState({
                      ...filtersState,
                      creatorId: target.value,
                    })}
                    value={filtersState.creatorId}
                  >
                    <MenuItem value="">
                      <Typography color="secondary" variant="caption">
                        ---
                      </Typography>
                    </MenuItem>
                    {creators.map(creator => (
                      <MenuItem
                        key={creator.id}
                        value={String(creator.id)}
                      >
                        <Typography>{creator.name}</Typography>
                      </MenuItem>
                    ))}
                  </Select>
                </div>
                <div className={classes.filterField}>
                  <Typography variant="caption">
                    {formatMessage({ id: 'filters.powerFrom' })}
                  </Typography>
                  <TextField
                    inputType="number"
                    label=""
                    onChange={({ target }) => setFiltersState({
                      ...filtersState,
                      powerFrom: target.value,
                    })}
                    value={filtersState.powerFrom}
                  />
                </div>
                <div className={classes.filterField}>
                  <Typography variant="caption">
                    {formatMessage({ id: 'filters.powerTo' })}
                  </Typography>
                  <TextField
                    inputType="number"
                    label=""
                    onChange={({ target }) => setFiltersState({
                      ...filtersState,
                      powerTo: target.value,
                    })}
                    value={filtersState.powerTo}
                  />
                </div>
                <div className={classes.filterField}>
                  <Typography variant="caption">
                    {formatMessage({ id: 'filters.yearFrom' })}
                  </Typography>
                  <TextField
                    inputType="number"
                    label=""
                    onChange={({ target }) => setFiltersState({
                      ...filtersState,
                      yearFrom: target.value,
                    })}
                    value={filtersState.yearFrom}
                  />
                </div>
                <div className={classes.filterField}>
                  <Typography variant="caption">
                    {formatMessage({ id: 'filters.yearTo' })}
                  </Typography>
                  <TextField
                    inputType="number"
                    label=""
                    onChange={({ target }) => setFiltersState({
                      ...filtersState,
                      yearTo: target.value,
                    })}
                    value={filtersState.yearTo}
                  />
                </div>
              </div>
              <div className={classes.filterActions}>
                <Button onClick={onClearFilters}>
                  <Typography>{formatMessage({ id: 'filters.clear' })}</Typography>
                </Button>
                <Button
                  colorVariant="primary"
                  onClick={onApplyFilters}
                  variant="primary"
                >
                  <Typography color="inherit">
                    {formatMessage({ id: 'filters.apply' })}
                  </Typography>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {listState.error && (
        <Alert severity="error">
          {listState.error}
        </Alert>
      )}

      {listState.isLoading && (
        <Loading />
      )}

      {!listState.isLoading && !listState.error && (
        <div className={classes.list}>
          {listState.items.map(artifact => (
            <Card key={artifact.id} disablePaddings>
              <Hover
                onClick={() => onGoToDetails(artifact.id)}
              >
                <div
                  className={classes.listItem}
                  onMouseEnter={() => setHoveredId(artifact.id)}
                  onMouseLeave={() => setHoveredId(null)}
                >
                  <div className={classes.listItemInfo}>
                    <Typography variant="subtitle">
                      {artifact.name}
                    </Typography>
                    <div className={classes.listItemMeta}>
                      <Typography variant="caption">
                        {`${formatMessage({ id: 'list.origin' })}: ${artifact.origin || '-'}`}
                      </Typography>
                      <Typography variant="caption">
                        {`${formatMessage({ id: 'list.powerLevel' })}: ${artifact.powerLevel}`}
                      </Typography>
                      <Typography variant="caption">
                        {`${formatMessage({ id: 'list.creator' })}: ${artifact.creator?.name || getCreatorName(artifact.creatorId) || '-'}`}
                      </Typography>
                    </div>
                  </div>
                  <div
                    className={`${classes.deleteAction} ${hoveredId === artifact.id ? classes.deleteActionVisible : ''}`}
                    onClick={(event) => event.stopPropagation()}
                  >
                    <IconButton onClick={() => setDeleteState({
                      artifact,
                      error: '',
                      isSubmitting: false,
                    })}
                    >
                      <IconDelete color="error" size={24} />
                    </IconButton>
                  </div>
                </div>
              </Hover>
            </Card>
          ))}
          {!listState.items.length && (
            <Loading variant="noData">
              <Typography>
                {formatMessage({ id: 'empty' })}
              </Typography>
            </Loading>
          )}
          <div className={classes.pagination}>
            <Pagination
              count={pagesCount}
              onChange={onChangePage}
              page={currentPage}
            />
          </div>
        </div>
      )}

      <Dialog
        onClose={() => setDeleteState({
          artifact: null,
          error: '',
          isSubmitting: false,
        })}
        open={Boolean(deleteState.artifact)}
      >
        <div className={classes.dialogContent}>
          <CardTitle>
            <Typography variant="subtitle">
              {formatMessage({ id: 'delete.title' })}
            </Typography>
          </CardTitle>
          <Typography>
            {formatMessage({
              id: 'delete.confirm',
            }, {
              name: deleteState.artifact?.name,
            })}
          </Typography>
          {deleteState.error && (
            <Alert severity="error">
              {deleteState.error}
            </Alert>
          )}
          <div className={classes.actions}>
            <Button
              disabled={deleteState.isSubmitting}
              onClick={() => setDeleteState({
                artifact: null,
                error: '',
                isSubmitting: false,
              })}
            >
              <Typography>{formatMessage({ id: 'delete.cancel' })}</Typography>
            </Button>
            <Button
              colorVariant="primary"
              isLoading={deleteState.isSubmitting}
              onClick={onDeleteArtifact}
              variant="primary"
            >
              <Typography color="inherit">
                {formatMessage({ id: 'delete.submit' })}
              </Typography>
            </Button>
          </div>
        </div>
      </Dialog>

      <Snackbar
        autoHideDuration={4000}
        onClose={() => setNotification('')}
        open={Boolean(notification)}
      >
        <Alert
          onClose={() => setNotification('')}
          severity="success"
          sx={{ width: '100%' }}
        >
          {notification}
        </Alert>
      </Snackbar>
    </div>
  );
}

export default ArtifactsList;