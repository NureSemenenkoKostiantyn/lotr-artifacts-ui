import * as pages from './pages';
import config from 'config';

const result = {
  [pages.defaultPage]: `${config.UI_URL_PREFIX}/${pages.defaultPage}`,
  [pages.login]: `${config.UI_URL_PREFIX}/${pages.login}`,
  [pages.secretPage]: `${config.UI_URL_PREFIX}/${pages.secretPage}`,
  [pages.artifacts]: `${config.UI_URL_PREFIX}/${pages.artifacts}`,
  [pages.artifactDetails]: `${config.UI_URL_PREFIX}/${pages.artifacts}/:artifactId`,
};

export default result;
