import { Dialog, ThemeProvider, studioTheme } from '@sanity/ui'
import { Suspense, lazy, useCallback, useState } from 'react'
import { createPortal } from 'react-dom'
import { ObjectInputProps, set, unset } from 'sanity'
import {
  ExternalFileFieldOptions,
  SanityUpload,
  VendorConfiguration,
} from '../types'
import CredentialsProvider from './Credentials/CredentialsProvider'
import SpinnerBox from './SpinnerBox'
import UploaderWithConfig from './Uploader/UploaderWithConfig'

// Lazy so the private internals `/lazy` entry it imports stays out of the studio's initial load
const Browser = lazy(() => import('./Browser/Browser'))

/**
 * Lets editors choose assets from external DAM inside the document editor.
 */
export default function createInput(vendorConfig: VendorConfiguration) {
  return function ExternalDamInput(props: ObjectInputProps<SanityUpload>) {
    const { onChange, value, schemaType } = props
    const {
      accept = vendorConfig?.defaultAccept,
      storeOriginalFilename = true,
    } = (schemaType?.options || {}) as ExternalFileFieldOptions

    const [browserOpen, setBrowserOpen] = useState(false)
    const [uploadedFile, setUploadedFile] = useState<SanityUpload | undefined>()

    const updateValue = useCallback(
      (document: SanityUpload) => {
        const patchValue = {
          _type: schemaType.name,
          asset: {
            _type: 'reference',
            _ref: document._id,
          },
        }
        onChange(set(patchValue))
        setBrowserOpen(false)
        setUploadedFile(document)
      },
      [onChange, setBrowserOpen, setUploadedFile, schemaType],
    )

    const removeFile = useCallback(() => {
      onChange(unset())
      setUploadedFile(undefined)
    }, [onChange, setUploadedFile])

    const toggleBrowser = useCallback(() => {
      setBrowserOpen((prev) => !prev)
    }, [setBrowserOpen])

    return (
      <CredentialsProvider vendorConfig={vendorConfig}>
        <ThemeProvider theme={studioTheme}>
          <UploaderWithConfig
            accept={accept}
            storeOriginalFilename={storeOriginalFilename}
            onSuccess={updateValue}
            chosenFile={uploadedFile || value}
            removeFile={removeFile}
            openBrowser={toggleBrowser}
            vendorConfig={vendorConfig}
          />
          {browserOpen &&
            createPortal(
              <Dialog
                header="Select File"
                id="file-browser"
                onClose={toggleBrowser}
                onClickOutside={toggleBrowser}
                width={5}
              >
                <Suspense fallback={<SpinnerBox />}>
                  <Browser
                    vendorConfig={vendorConfig}
                    onSelect={updateValue}
                    accept={accept}
                  />
                </Suspense>
              </Dialog>,
              document.getElementsByTagName('body')[0],
            )}
        </ThemeProvider>
      </CredentialsProvider>
    )
  }
}
