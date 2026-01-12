import ArtifactDetailsPage from 'pages/artifactDetails';
import PageContainer from './components/PageContainer';
import React from 'react';

const ArtifactDetails = (props) => {
  return (
    <PageContainer fullWidth>
      <ArtifactDetailsPage {...props} />
    </PageContainer>
  );
};

export default ArtifactDetails;