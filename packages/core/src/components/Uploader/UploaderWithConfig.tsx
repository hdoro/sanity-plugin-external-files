import { Card, Spinner, Box } from '@sanity/ui'
import React, { Suspense, lazy } from 'react'
import { CredentialsContext } from '../Credentials/CredentialsProvider'
import SpinnerBox from '../SpinnerBox'
import Uploader, { UploaderProps } from './Uploader'

// Lazy so the private internals `/lazy` entry it imports stays out of the studio's initial load
const ConfigureCredentials = lazy(
  () => import('../Credentials/ConfigureCredentials'),
)

export interface UploaderWithConfigProps
  extends Omit<UploaderProps, 'sanityClient'> {}

const UploaderWithConfig: React.FC<UploaderWithConfigProps> = (props) => {
  const { status } = React.useContext(CredentialsContext)

  if (status === 'missingCredentials') {
    return (
      <Suspense fallback={<SpinnerBox />}>
        <ConfigureCredentials vendorConfig={props.vendorConfig} />
      </Suspense>
    )
  }

  if (status === 'loading') {
    return (
      <Card
        border
        style={{
          paddingBottom: '56.25%',
          position: 'relative',
        }}
      >
        <Box
          style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            transform: 'translate(-50%,-50%)',
          }}
        >
          <Spinner />
        </Box>
      </Card>
    )
  }

  return <Uploader {...props} />
}

export default UploaderWithConfig
