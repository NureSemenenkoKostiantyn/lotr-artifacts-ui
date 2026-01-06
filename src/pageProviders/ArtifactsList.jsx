import ArtifactsListPage from 'pages/artifactsList';
import PageContainer from './components/PageContainer';
import React from 'react';

const ArtifactsList = (props) => {
  return (
    <PageContainer fullWidth>
      <ArtifactsListPage {...props} />
    </PageContainer>
  );
};

export default ArtifactsList;
