import {defineCliConfig} from 'sanity/cli'

export default defineCliConfig({
  api: {
    projectId: 'dblsb3nj',
    dataset: 'production'
  },
  /** Hosted Studio address: https://cardigan-studio.sanity.studio (used by `npx sanity deploy`). */
  studioHost: 'cardigan-studio',
  deployment: {
    /** ID of the deployed Studio app, so later deploys update it without prompting. */
    appId: 'ihf5ha7zbc3sukqkk6jjui1t',
    /**
     * Enable auto-updates for studios.
     * Learn more at https://www.sanity.io/docs/studio/latest-version-of-sanity#k47faf43faf56
     */
    autoUpdates: true,
  },
})
