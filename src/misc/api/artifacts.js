import axios from 'misc/requests';
import config from 'config';

const {
  ARTIFACTS_SERVICE,
} = config;

const artifactPath = `${ARTIFACTS_SERVICE}/api/artifact`;

export const getArtifact = (artifactId) => axios.get(
  `${artifactPath}/${artifactId}`,
);

export const getArtifactsList = (payload) => axios.post(
  `${artifactPath}/_list`,
  payload,
);

export const createArtifact = (artifact) => axios.post(
  `${artifactPath}`,
  artifact,
);

export const updateArtifact = (artifactId, artifact) => axios.put(
  `${artifactPath}/${artifactId}`,
  artifact,
);

export const deleteArtifact = (artifactId) => axios.delete(
  `${artifactPath}/${artifactId}`,
);

const exportFunctions = {
  createArtifact,
  deleteArtifact,
  getArtifact,
  getArtifactsList,
  updateArtifact,
};

export default exportFunctions;