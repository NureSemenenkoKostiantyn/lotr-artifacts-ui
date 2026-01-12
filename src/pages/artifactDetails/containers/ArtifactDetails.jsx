import Alert from '@mui/material/Alert';
import Snackbar from '@mui/material/Snackbar';
import Button from 'components/Button';
import Card from 'components/Card';
import CardActions from 'components/CardActions';
import CardContent from 'components/CardContent';
import CardTitle from 'components/CardTitle';
import IconButton from 'components/IconButton';
import IconArrowBack from 'components/icons/ArrowBack';
import IconEdit from 'components/icons/Edit';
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
import { createArtifact, getArtifact, updateArtifact } from 'misc/api/artifacts';
import { getCreators } from 'misc/api/creators';
import { createUseStyles } from 'react-jss';
import { useEffect, useMemo, useState } from 'react';
import { useIntl } from 'react-intl';
import { useParams } from 'react-router-dom';

const getClasses = createUseStyles((theme) => ({
  pageHeader: {
    alignItems: 'center',
    display: 'flex',
    flexDirection: 'column',
    gap: `${theme.spacing(1)}px`,
    justifyContent: 'space-between',
    marginBottom: `${theme.spacing(2)}px`,
    width: '100%',
    '@media (min-width: 768px)': {
      flexDirection: 'row',
    },
  },
  titleBlock: {
    display: 'flex',
    flexDirection: 'column',
    gap: `${theme.spacing(0.5)}px`,
  },
  headerActions: {
    alignItems: 'center',
    display: 'flex',
    flexWrap: 'wrap',
    gap: `${theme.spacing(1)}px`,
    justifyContent: 'flex-end',
  },
  section: {
    display: 'flex',
    flexDirection: 'column',
    gap: `${theme.spacing(2)}px`,
  },
  fieldGrid: {
    display: 'grid',
    gap: `${theme.spacing(2)}px`,
    gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
  },
  fieldBlock: {
    display: 'flex',
    flexDirection: 'column',
    gap: `${theme.spacing(0.5)}px`,
  },
  fieldRow: {
    display: 'grid',
    gap: `${theme.spacing(1)}px`,
    gridTemplateColumns: '200px 1fr',
    alignItems: 'center',
  },
  fieldLabel: {
    color: theme.typography.color.secondary,
  },
  actions: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: `${theme.spacing(1)}px`,
    justifyContent: 'flex-end',
  },
}));

const sanitizeSearchParams = (params) => Object.entries(params).reduce((acc, [key, value]) => {
  if (value !== undefined && value !== null && value !== '') {
    acc[key] = value;
  }
  return acc;
}, {});

const buildFormState = (artifact = {}) => ({
  creatorId: artifact.creatorId !== undefined
    ? String(artifact.creatorId)
    : artifact.creator?.id !== undefined
      ? String(artifact.creator.id)
      : '',
  name: artifact.name || '',
  origin: artifact.origin || '',
  powerLevel: artifact.powerLevel !== undefined && artifact.powerLevel !== null
    ? String(artifact.powerLevel)
    : '',
  tags: artifact.tags || '',
  yearCreated: artifact.yearCreated !== undefined && artifact.yearCreated !== null
    ? String(artifact.yearCreated)
    : '',
});

const extractError = (error, formatMessage) => {
  if (Array.isArray(error) && error.length) {
    return error[0]?.description || error[0]?.detail;
  }
  if (typeof error === 'string') {
    return error;
  }
  if (error?.detail) {
    return error.detail;
  }
  return formatMessage({ id: 'errors.save' });
};

const modes = {
  edit: 'edit',
  view: 'view',
};

function ArtifactDetails() {
  const { formatMessage } = useIntl();
  const changePage = useChangePage();
  const { theme } = useTheme();
  const classes = getClasses({ theme });
  const locationSearch = useLocationSearch();
  const { artifactId } = useParams();

  const isCreateMode = artifactId === 'new';

  const persistedSearch = useMemo(
    () => sanitizeSearchParams({
      ...locationSearch,
    }),
    [locationSearch],
  );

  const [artifact, setArtifact] = useState(null);
  const [creators, setCreators] = useState([]);
  const [formState, setFormState] = useState(buildFormState());
  const [mode, setMode] = useState(
    isCreateMode ? modes.edit : modes.view,
  );
  const [status, setStatus] = useState({
    isLoading: !isCreateMode,
    isSaving: false,
    loadError: '',
    saveError: '',
  });
  const [notification, setNotification] = useState('');
  const [validationErrors, setValidationErrors] = useState({});

  const loadCreators = () => {
    getCreators().then(setCreators).catch(() => setCreators([]));
  };

  useEffect(() => {
    loadCreators();
  }, []);

  useEffect(() => {
    if (isCreateMode) {
      setArtifact(null);
      setFormState(buildFormState());
      setStatus(prevState => ({
        ...prevState,
        isLoading: false,
        loadError: '',
      }));
      return;
    }

    setStatus(prevState => ({
      ...prevState,
      isLoading: true,
      loadError: '',
    }));

    getArtifact(artifactId)
      .then((response) => {
        setArtifact(response);
        setFormState(buildFormState(response));
        setValidationErrors({});
        setStatus(prevState => ({
          ...prevState,
          isLoading: false,
        }));
      })
      .catch(() => setStatus(prevState => ({
        ...prevState,
        isLoading: false,
        loadError: formatMessage({ id: 'errors.load' }),
      })));
  }, [artifactId, formatMessage, isCreateMode]);

  const onBack = () => changePage({
    locationSearch: persistedSearch,
    pathname: pagesURLs[pages.artifacts],
  });

  const onEdit = () => {
    setFormState(buildFormState(artifact));
    setMode(modes.edit);
    setValidationErrors({});
    setStatus(prevState => ({
      ...prevState,
      saveError: '',
    }));
  };

  const validateForm = () => {
    const errors = {};
    if (!formState.name?.trim() || formState.name.trim().length > 255) {
      errors.name = formatMessage({ id: 'errors.validation.name' });
    }
    if (!formState.origin?.trim() || formState.origin.trim().length > 255) {
      errors.origin = formatMessage({ id: 'errors.validation.origin' });
    }
    if (!formState.creatorId) {
      errors.creatorId = formatMessage({ id: 'errors.validation.creator' });
    }
    const year = Number(formState.yearCreated);
    if (formState.yearCreated === ''
      || Number.isNaN(year)
      || !Number.isInteger(year)
      || year < 0
    ) {
      errors.yearCreated = formatMessage({ id: 'errors.validation.year' });
    }
    const powerLevel = Number(formState.powerLevel);
    if (formState.powerLevel === ''
      || Number.isNaN(powerLevel)
      || !Number.isInteger(powerLevel)
      || powerLevel < 0
      || powerLevel > 10000
    ) {
      errors.powerLevel = formatMessage({ id: 'errors.validation.power' });
    }
    if (formState.tags && formState.tags.length > 500) {
      errors.tags = formatMessage({ id: 'errors.validation.tags' });
    }
    setValidationErrors(errors);
    return !Object.keys(errors).length;
  };

  const onCancel = () => {
    if (isCreateMode) {
      onBack();
      return;
    }
    setFormState(buildFormState(artifact));
    setValidationErrors({});
    setStatus(prevState => ({
      ...prevState,
      saveError: '',
    }));
    setMode(modes.view);
  };

  const onSubmit = () => {
    if (!validateForm()) {
      return;
    }
    const payload = {
      creatorId: Number(formState.creatorId),
      name: formState.name.trim(),
      origin: formState.origin.trim(),
      powerLevel: Number(formState.powerLevel),
      tags: formState.tags.trim(),
      yearCreated: Number(formState.yearCreated),
    };
    setStatus(prevState => ({
      ...prevState,
      isSaving: true,
      saveError: '',
    }));
    const request = isCreateMode
      ? createArtifact(payload)
      : updateArtifact(artifactId, payload);
    request
      .then((response) => {
        const nextArtifact = response || {
          ...(artifact || {}),
          ...payload,
        };
        setArtifact(nextArtifact);
        setFormState(buildFormState(nextArtifact));
        setValidationErrors({});
        setStatus(prevState => ({
          ...prevState,
          isSaving: false,
          saveError: '',
        }));
        setMode(modes.view);
        setNotification(formatMessage({
          id: isCreateMode ? 'toast.created' : 'toast.updated',
        }));
        if (isCreateMode && (nextArtifact?.id || response?.id)) {
          changePage({
            locationSearch: persistedSearch,
            pathname: pagesURLs[pages.artifactDetails]
              .replace(':artifactId', nextArtifact.id || response.id),
            replace: true,
          });
        }
      })
      .catch((error) => setStatus(prevState => ({
        ...prevState,
        isSaving: false,
        saveError: extractError(error, formatMessage),
      })));
  };

  const getCreatorName = (creatorId) => creators
    .find(creator => String(creator.id) === String(creatorId))?.name;

  const renderField = (label, value) => (
    <div className={classes.fieldRow}>
      <Typography className={classes.fieldLabel} variant="caption">
        {label}
      </Typography>
      <Typography variant="subtitle">
        {(value || value === 0) ? value : '-'}
      </Typography>
    </div>
  );

  const isLoading = status.isLoading;
  const hasLoadError = Boolean(status.loadError);

  return (
    <div>
      <div className={classes.pageHeader}>
        <div className={classes.titleBlock}>
          <Typography variant="title">
            {mode === modes.view && artifact?.name
              ? artifact.name
              : formatMessage({ id: isCreateMode ? 'title.new' : 'subtitle.edit' })}
          </Typography>
          {(artifact?.origin || formState.origin) && (
            <Typography color="secondary">
              {artifact?.origin || formState.origin}
            </Typography>
          )}
        </div>
        <div className={classes.headerActions}>
          <Button
            onClick={onBack}
            startIcon={<IconArrowBack size={20} />}
          >
            <Typography>{formatMessage({ id: 'button.back' })}</Typography>
          </Button>
          {!isCreateMode && mode === modes.view && (
            <IconButton onClick={onEdit}>
              <IconEdit size={24} />
            </IconButton>
          )}
        </div>
      </div>

      <Card>
        <CardTitle>
          <Typography variant="subtitle">
            {formatMessage({ id: mode === modes.edit ? 'subtitle.edit' : 'subtitle.details' })}
          </Typography>
        </CardTitle>
        <CardContent>
          {isLoading && <Loading />}

          {hasLoadError && (
            <Alert severity="error">
              {status.loadError}
            </Alert>
          )}

          {!isLoading && !hasLoadError && (
            <div className={classes.section}>
              {mode === modes.view && (
                <div className={classes.section}>
                  {renderField(formatMessage({ id: 'label.name' }), artifact?.name)}
                  {renderField(
                    formatMessage({ id: 'label.creator' }),
                    artifact?.creator?.name
                      || getCreatorName(artifact?.creatorId)
                  )}
                  {renderField(formatMessage({ id: 'label.origin' }), artifact?.origin)}
                  {renderField(formatMessage({ id: 'label.tags' }), artifact?.tags)}
                  {renderField(formatMessage({ id: 'label.yearCreated' }), artifact?.yearCreated)}
                  {renderField(formatMessage({ id: 'label.powerLevel' }), artifact?.powerLevel)}
                </div>
              )}

              {mode === modes.edit && (
                <div className={classes.section}>
                  <div className={classes.fieldGrid}>
                    <div className={classes.fieldBlock}>
                      <TextField
                        isError={Boolean(validationErrors.name)}
                        label={formatMessage({ id: 'label.name' })}
                        onChange={({ target }) => setFormState({
                          ...formState,
                          name: target.value,
                        })}
                        value={formState.name}
                      />
                      {validationErrors.name && (
                        <Typography color="error" variant="caption">
                          {validationErrors.name}
                        </Typography>
                      )}
                    </div>
                    <div className={classes.fieldBlock}>
                      <TextField
                        isError={Boolean(validationErrors.origin)}
                        label={formatMessage({ id: 'label.origin' })}
                        onChange={({ target }) => setFormState({
                          ...formState,
                          origin: target.value,
                        })}
                        value={formState.origin}
                      />
                      {validationErrors.origin && (
                        <Typography color="error" variant="caption">
                          {validationErrors.origin}
                        </Typography>
                      )}
                    </div>
                    <div className={classes.fieldBlock}>
                      <TextField
                        label={formatMessage({ id: 'label.tags' })}
                        isError={Boolean(validationErrors.tags)}
                        multiline
                        onChange={({ target }) => setFormState({
                          ...formState,
                          tags: target.value,
                        })}
                        value={formState.tags}
                      />
                      {validationErrors.tags && (
                        <Typography color="error" variant="caption">
                          {validationErrors.tags}
                        </Typography>
                      )}
                    </div>
                    <div className={classes.fieldBlock}>
                      <TextField
                        inputType="number"
                        isError={Boolean(validationErrors.yearCreated)}
                        label={formatMessage({ id: 'label.yearCreated' })}
                        onChange={({ target }) => setFormState({
                          ...formState,
                          yearCreated: target.value,
                        })}
                        value={formState.yearCreated}
                      />
                      {validationErrors.yearCreated && (
                        <Typography color="error" variant="caption">
                          {validationErrors.yearCreated}
                        </Typography>
                      )}
                    </div>
                    <div className={classes.fieldBlock}>
                      <TextField
                        inputType="number"
                        isError={Boolean(validationErrors.powerLevel)}
                        label={formatMessage({ id: 'label.powerLevel' })}
                        onChange={({ target }) => setFormState({
                          ...formState,
                          powerLevel: target.value,
                        })}
                        value={formState.powerLevel}
                      />
                      {validationErrors.powerLevel && (
                        <Typography color="error" variant="caption">
                          {validationErrors.powerLevel}
                        </Typography>
                      )}
                    </div>
                    <div className={classes.fieldBlock}>
                      <Typography variant="caption">
                        {formatMessage({ id: 'label.creator' })}
                      </Typography>
                      <Select
                        fullWidth
                        onChange={({ target }) => setFormState({
                          ...formState,
                          creatorId: target.value,
                        })}
                        value={formState.creatorId}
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
                      {validationErrors.creatorId && (
                        <Typography color="error" variant="caption">
                          {validationErrors.creatorId}
                        </Typography>
                      )}
                    </div>
                  </div>
                  {status.saveError && (
                    <Alert severity="error">
                      {status.saveError}
                    </Alert>
                  )}
                </div>
              )}
            </div>
          )}
        </CardContent>
        {mode === modes.edit && !hasLoadError && (
          <CardActions>
            <div className={classes.actions}>
              <Button
                disabled={status.isSaving}
                onClick={onCancel}
              >
                <Typography>{formatMessage({ id: 'button.cancel' })}</Typography>
              </Button>
              <Button
                colorVariant="primary"
                isLoading={status.isSaving}
                onClick={onSubmit}
                variant="primary"
              >
                <Typography color="inherit">
                  {formatMessage({ id: isCreateMode ? 'button.create' : 'button.save' })}
                </Typography>
              </Button>
            </div>
          </CardActions>
        )}
      </Card>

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

export default ArtifactDetails;