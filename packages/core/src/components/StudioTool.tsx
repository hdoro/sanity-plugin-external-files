import React, { Suspense, lazy } from 'react'
import { VendorConfiguration } from '../types'
import CredentialsProvider from './Credentials/CredentialsProvider'
import SpinnerBox from './SpinnerBox'

// Lazy so the private internals `/lazy` entry it imports stays out of the studio's initial load
const Browser = lazy(() => import('./Browser/Browser'))

const StudioTool: React.FC<VendorConfiguration> = (props) => {
  return (
    <CredentialsProvider vendorConfig={props}>
      <Suspense fallback={<SpinnerBox />}>
        <Browser vendorConfig={props} />
      </Suspense>
    </CredentialsProvider>
  )
}

export default StudioTool
