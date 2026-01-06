import axios from 'misc/requests';
import config from 'config';

const {
  ARTIFACTS_SERVICE,
} = config;

const creatorsPath = `${ARTIFACTS_SERVICE}/api/creators`;

export const getCreators = () => axios.get(creatorsPath);

const exportFunctions = {
  getCreators,
};

export default exportFunctions;