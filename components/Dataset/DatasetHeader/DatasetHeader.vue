<script setup>


import {compose, head, last, propOr, split} from 'ramda'

// import EventBus from '@/utils/event-bus'
import {getLicenseAbbr, getLicenseLink} from '~/utils/license-util.js'
import {EMBARGO_ACCESS} from '~/utils/constants.js'

import {computed} from "vue";

const runtimeConfig = useRuntimeConfig()

const emit = defineEmits(['update-embargo-access']);


const props = defineProps({
  datasetDetails: {
    type: Object,
    default: () => {}
  },
  versions: {
    type: Array,
    default: () => []
  },
  lastUpdatedDate: {
    type: String,
    default: ''
  },
  datasetDescription: {
    type: String,
    default: ''
  },
  isDatasetEmbargoed: {
    type: Boolean,
    default: false
  },
  hasAgreement: {
    type: Boolean,
    default: false
  },
  dataUseAgreement: {
    type: Object,
    default: () => {}
  }
})

const isDownloadModalVisible = ref(false)
const isVersionModalVisible = ref(false)
const isContributorListVisible = ref(true)
const isSigningAgreement = ref(false)
const isDataUseAgreementSignDialogVisible = ref(false)


/**
 * Compute if the get dataset button should be visible
 * based on if the dataset is embargoed, and the user's
 * access to the dataset
 * @returns {Boolean}
 */
const isGetDatasetBtnVisible = computed(() => {
  return props.isDatasetEmbargoed
    ? props.datasetDetails.embargoAccess === EMBARGO_ACCESS.GRANTED
    : true
})

/**
 * Compute if the get dataset button is disabled
 * Public datasets, users who are logged in and non-logged-in users
 * should be able to download datasets as a zip up to 5GB. and see
 * the S3 info otherwise
 * Embargoed datasets. Only users who are logged in and have access
 * to the dataset should be able to download the dataset.
 * @returns {Boolean}
 */
const isGetDatasetBtnDisabled = computed(() => {
  return props.isDatasetEmbargoed
})

const datasetContributorsList = computed(() => {
  return isContributorListVisible.value
    ? datasetContributors.value
    : [last(datasetContributors.value)]
})

/**
 * Gets dataset size for download
 * @returns {Number}
 */
const getDownloadSize = computed(() => {
  return propOr(0, 'size', props.datasetDetails)
})



/**
 * Gets dataset ID
 * @returns {Number}
 */
const datasetId = computed(() => {
  return propOr(0, 'id', props.datasetDetails)
})

// Whether the dataset is in Epilepsy.Science's bucket in the Registry of
// Open Data on AWS, where a notebook reads it (at its latest version): its
// manifest is there.
const inOpenData = ref(false)
async function checkOpenData(id) {
  inOpenData.value = false
  if (!id) return
  const { OPEN_DATA_PORTALS } = await import('@pennsieve/notebooks/utils/openDataPortals')
  const { bucket } = OPEN_DATA_PORTALS.epilepsyScience
  try {
    const resp = await fetch(`https://${bucket}.s3.amazonaws.com/${id}/manifest.json`, { method: 'HEAD' })
    inOpenData.value = resp.ok && datasetId.value === id
  } catch {
    inOpenData.value = false
  }
}
onMounted(() => checkOpenData(datasetId.value))
watch(datasetId, checkOpenData)

// "Open in a notebook": from the Open Data copy when there is one, else the
// published version on Pennsieve Discover. Embargoed datasets can't open.
const notebookQuery = computed(() =>
  inOpenData.value
    ? { dataset: datasetId.value }
    : { publicDataset: datasetId.value, version: currentVersion.value }
)

/**
 * Version number of the dataset being viewed
 * @returns {Number}
 */
const currentVersion = computed(() => {
  return propOr(1, 'version', props.datasetDetails)
})

/**
 * dataset revision property
 * @returns {Number | null}
 */
const revision = computed(() => {
  return propOr(null, 'revision', props.datasetDetails)
})

/**
 * computes the right text based on the version and revision
 * @returns {String}
 */
const versionRevisionText = computed(() => {
  const versionText = `Version ${currentVersion.value}`
  const revisionText = revision.value ? `, Revision ${revision.value}` : ''
  return versionText + revisionText
})

/**
 * Gets license link
 * @returns {String}
 */
const licenseLink = computed(() => {
  return getLicenseLink(datasetLicense.value)
})

/**
 * Returns the dataset title
 * @returns {String}
 */
const datasetTitle = computed(() => {
  return propOr('', 'name', props.datasetDetails)
})

/**
 * Checks if a banner image exists or not
 * @returns {Boolean}
 */
const datasetImage = computed(() => {
  const banner = propOr('', 'banner', props.datasetDetails)
  if (!banner.includes('banner.jpg') || banner === '') {
    return true
  }
  return false
})

/**
 * Returns dataset banner
 * @returns {String}
 */
const getDatasetImage = computed(() => {
  return propOr('', 'banner', props.datasetDetails)
})

/**
 * Scrolls down to the Files section of the dataset page
 */
function scrollToFilesSection() {
  document.getElementById('files')?.scrollIntoView({ behavior: 'smooth' })
}

/**
 * Returns the files associated with the dataset
 * @returns {String}
 */
const datasetFiles = computed(() => {
  return propOr('', 'fileCount', props.datasetDetails)
})

/**
 * Returns the dataset storage count
 * @returns {Object}
 */
const datasetStorage = computed(() => {
  const storage = compose(
    split(' '),
    useFormatMetric,
    propOr(0, 'size')
  )(props.datasetDetails)

  return storage.reduce((number, unit) => {
    return {
      number,
      unit
    }
  })
})

/**
 * Returns the dataset record count
 * @returns {String}
 */
const datasetRecords = computed(() => {
  return propOr('', 'recordCount', props.datasetDetails)
})

/**
 * Returns the license abbr associated with the dataset
 * @returns {String}
 */
const datasetLicense = computed(() => {
  const licenseKey = propOr('', 'license', props.datasetDetails)
  return getLicenseAbbr(licenseKey)
})


const datasetLicenseName = computed(() => {
  return propOr('', 'license', props.datasetDetails)
})


/**
 * Returns the list of contributors who contributed to the dataset
 * @returns {String}
 */
const datasetContributors = computed(() => {
  return propOr([], 'contributors', props.datasetDetails)
})

/**
 * Gets the first contributor from the list
 * @returns {String}
 */
const firstContributor = computed(() => {
  return head(datasetContributors.value)
})

/**
 * Gets the last contributor from the list
 * @returns {String}
 */
const lastContributor = computed(() => {
  return last(datasetContributors.value)
})

/**
 * Compute dataset owner
 * @returns {String}
 */
const datasetOwner = computed(() => {
  return propOr('', 'ownerName', props.datasetDetails)
})

/**
 * Return corresponding contributor details
 * @returns {Object}
 */
const correspondingContributor = computed(() => {
  const firstName = propOr('', 'ownerFirstName', props.datasetDetails)
  const lastName = propOr('', 'ownerLastName', props.datasetDetails)
  const orcid = propOr('', 'ownerOrcid', props.datasetDetails)
  return {
    firstName,
    lastName,
    orcid
  }
})

onMounted((to, from) => {
  // EventBus.$on('close-version-dialog', closeVersionModal)
  /**
   * Sets the contributors list to collapsed
   * if there are more than five contributors
   */
  isContributorListVisible.value = datasetContributors.value.length < 25
})

/**
 * Formats the number to include commas
 * @param {String} number
 */
function formatNumber(number) {
  return number.toString().replace(/(\d)(?=(\d{3})+(?!\d))/g, '$1,')
}

/**
 * Opens the Get Dataset modal
 */
function getDataset() {
  isDownloadModalVisible.value = true
}

/**
 * Opens the version history modal
 */
function getVersionHistory() {
  isVersionModalVisible.value = true
}

/**
 * Closes the version history modal
 */
function closeVersionModal() {
  isVersionModalVisible.value = false
}

/**
 * If has agreement, open dialog and prompt user to sign
 * Otherwise, request access
 */
function onRequestAccessClick() {
  if (props.hasAgreement.value) {
    isSigningAgreement.value = true
    isDataUseAgreementSignDialogVisible.value = true
  } else {
    requestAccess()
  }
}


// TODO: Uncomment this function when the login setup is ready
/**
 * Opens Data Use Agreement Modal
 * @param {Number} dataUseAgreementId
 */
// async function requestAccess(dataUseAgreementId) {

//   const url = `${runtimeConfig.public.discover_api_host}/datasets/${props.datasetDetails.id}/preview`

//   useSendXhr(url,{
//     header: {},
//     method: 'POST',
//     body: {
//       datasetId: props.datasetDetails.id,
//       dataUseAgreementId
//     }
//   }).then(() => {
//     isDataUseAgreementSignDialogVisible.value = false
//     isSigningAgreement.value = false
//     emit('update-embargo-access', EMBARGO_ACCESS.REQUESTED)

//     EventBus.$emit('toast', {
//       detail: {
//         msg: `Your request has been successfully submitted.`,
//         type: 'success',
//         class: 'request-submitted'
//       }
//     })
//   }).catch((error) => {
//     throw error
//   })

// }

/**
 * Download the agreement
 */
function downloadAgreement() {
  const url = `${runtimeConfig.public.discover_api_host}/datasets/${props.datasetDetails.id}/data-use-agreement/download`
  isDataUseAgreementSignDialogVisible.value = false
  isSigningAgreement.value = false

  const downloadEl = document.createElement('a')
  downloadEl.setAttribute('href', url)
  downloadEl.setAttribute('download', 'download')

  if (document.createEvent) {
    const event = document.createEvent('MouseEvents')
    event.initEvent('click', true, true)
    downloadEl.dispatchEvent(event)
  } else {
    downloadEl.click()
  }
}

const isRehydrationModalVisible = ref(false)



</script>


<template>
  <div class="dataset-header">
    <div class="header-panel">
    <div class="row header-panel__body">
      <div class="col-xs-12 col-sm-8 header-text-col">
        <p class="es-label">Dataset</p>
        <h1 class="dataset-title">
          {{ datasetTitle }}
        </h1>

        <div class="dataset-owners">
          <template v-if="!isContributorListVisible">
            <contributor-item :contributor="firstContributor" />
            <button
              class="contributors-button"
              href="#"
              @click.prevent="isContributorListVisible = true"
            >
              <span class="button-text">...</span>
            </button>
          </template>

          <div
            v-for="(contributor, idx) in datasetContributorsList"
            :key="contributor.id"
            class="contributor-item-wrap"
          >
            <contributor-item :contributor="contributor" />
            <template v-if="idx < datasetContributorsList.length - 1">
              ,
            </template>
          </div>
        </div>

        <p class="dataset-description">
          {{ datasetDescription }}
        </p>
        <div class="dataset-meta">
          <div class="dataset-updated-date">
            Updated on {{ lastUpdatedDate }} (<a
              href="#"
              @click.prevent="getVersionHistory"
              >{{ versionRevisionText }}</a
            >)
          </div>
          <div class="dataset-corresponding-contributor">
            <p>Corresponding Contributor:</p>
            <contributor-item :contributor="correspondingContributor" />
            
          </div>
        </div>
        <bf-button
          v-if="isGetDatasetBtnVisible"
          key="btn-get-dataset"
          :disabled="isGetDatasetBtnDisabled"
          class="get-dataset-button"
          @click="getDataset"
        >
          Get Dataset
        </bf-button>
        <NuxtLink
          v-if="!isDatasetEmbargoed"
          :to="{ path: '/notebooks/new', query: notebookQuery }"
          class="notebook-button"
        >
          Open in a notebook
        </NuxtLink>
        <bf-button
          v-if="isDatasetEmbargoed && datasetDetails.embargoAccess === null"
          key="btn-request-access"
          class="get-dataset-button"
          @click="onRequestAccessClick"
        >
          <IconLock/>
          Request Access
        </bf-button>

        <p
          v-if="
            isDatasetEmbargoed &&
              datasetDetails.embargoAccess === EMBARGO_ACCESS.REQUESTED
          "
          key="request-access-pending"
          class="requested-label"
        >
          Your request for access is pending.
        </p>
      </div>
      <div class="col-xs-12 col-sm-4 first-xs last-sm">
        <div class="header-image-section">
          <dataset-banner-image class="dataset-image" :src="getDatasetImage" />
        </div>
      </div>
    </div>

    <div class="header-stats-section">
      <div class="row">
        <div class="col-xs-6 col-sm-3">
          <div class="header-stats-block">
            <IconFiles class="mr-8" :height="20" :width="20"/>
            <div>
              <a
                v-if="datasetFiles > 0"
                href="#files"
                class="files-link"
                @click.prevent="scrollToFilesSection"
              >
                <strong>{{ formatNumber(datasetFiles) }}</strong> Files
              </a>

              <template v-else>
                No Files
              </template>
            </div>
          </div>
        </div>
        <div class="col-xs-6 col-sm-3">
          <div class="header-stats-block">
            <IconStorage class="mr-8" :height="20" :width="20"/>
            <div>
              <strong>{{ datasetStorage.number }}</strong>
              {{ datasetStorage.unit }}
            </div>
          </div>
        </div>
        <div class="col-xs-6 col-sm-3">
          <div class="header-stats-block">
            <IconDocument class="mr-8" :height="20" :width="20"/>

            <div>
              <template v-if="datasetRecords > 0">
                <strong>{{ formatNumber(datasetRecords) }}</strong> Records
              </template>

              <template v-else>
                No Records
              </template>
            </div>
          </div>
        </div>
        <div class="col-xs-6 col-sm-3">
          <div class="header-stats-block">
            <IconLicense class="mr-8" :height="20" :width="20"/>
            <div>
              <template v-if="datasetLicense">
                <el-tooltip
                  class="item"
                  effect="dark"
                  :content="datasetLicenseName"
                  placement="top"
                  :visible-arrow="false"
                  :teleported="false"
                >
                  <a :href="licenseLink" target="_blank">
                    {{ datasetLicense }}
                  </a>
                </el-tooltip>
              </template>

              <template v-else>
                No License Selected
              </template>
            </div>
          </div>
        </div>
      </div>
    </div>
    </div>

    <download-dataset
      v-model:visible="isDownloadModalVisible"
      :dataset-details="datasetDetails"
      :versions="versions"
      :download-size="getDownloadSize"
      @close-download-dialog="isDownloadModalVisible = false"
      @open-hydration-dialog="isRehydrationModalVisible = true"
    />

    <rehydration-modal
      v-model:visible="isRehydrationModalVisible"
      :version="props.datasetDetails.version"
      :dataset-id="props.datasetDetails.id"
      @close-rehydration-dialog="isRehydrationModalVisible = false"
    />

    <version-history
      v-model:visible="isVersionModalVisible"
      :dataset-id="datasetId"
      :versions="props.versions"
      @close-version-dialog="closeVersionModal"
    />

<!--    <data-use-agreement-sign-dialog-->
<!--      :visible.sync="isDataUseAgreementSignDialogVisible"-->
<!--      :data-use-agreement="dataUseAgreement"-->
<!--      :is-signing-agreement.sync="isSigningAgreement"-->
<!--      @submit="requestAccess"-->
<!--      @download="downloadAgreement"-->
<!--    />-->
  </div>
</template>

<style lang="scss" scoped>
@use '@/assets/scss/variables';

.files-link {
  color: $es-primary-color;
  text-decoration: none;

  &:hover {
    text-decoration: underline;
  }
}

.header-image-section {
  display: flex;
  justify-content: flex-end;

  .dataset-image {
    display: block;
    width: 100%;
    max-width: 240px;
    aspect-ratio: 1;
    object-fit: cover;
    border: 1px solid $es-border;
    border-radius: $es-radius-sm;
    background: #fff;
  }

  @media (max-width: 48em) {
    justify-content: flex-start;
    margin-bottom: 20px;
    .dataset-image { max-width: 200px; }
  }
}

.header-text-col { padding-right: 32px; }

/* White panel so body text never sits directly on the dot grid */
.header-panel {
  background: #fff;
  border: 1px solid $es-border;
  border-radius: $es-radius;
  overflow: hidden;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.04);

  &__body {
    margin: 0;
    padding: 28px 32px 32px;
    [class*='col-'] { padding: 0; }
  }
}

/* Stats as the panel footer */
.header-stats-section {
  border-top: 1px solid $es-border;
  background: #f7f9fb;

  .row { margin: 0; }
  [class*='col-'] { padding: 0; }
}

.header-stats-block {
  align-items: center;
  display: flex;
  padding: 14px 24px;
  border: 0;
  font-size: 0.9rem;
  color: #555;

  strong { color: #000; font-size: 1.1rem; margin-right: 3px; }
  svg { color: $es-teal; flex-shrink: 0; }

  a {
    color: $es-primary;
    &:hover { text-decoration: underline; }
  }
}
/* dividers between adjacent boxes */
.col-sm-3:not(:first-child) .header-stats-block { border-left: 1px solid $es-border; }
@media (max-width: 48em) {
  .col-sm-3:nth-child(3) .header-stats-block { border-left: 0; }
  .col-sm-3:nth-child(n+3) .header-stats-block { border-top: 1px solid $es-border; }
}

.dataset-header {
  padding-top: 8px;

  .es-label { display: inline-flex; }

  .es-label { margin: 0 0 10px; }

  h1 {
    font-size: 1.85rem;
    color: #000;
    font-weight: 600;
    margin: 0 0 16px;
    line-height: 1.25;
    word-break: break-word;
    text-transform: none;
  }
}

.dataset-description {
  color: #333;
  font-size: 1rem;
  line-height: 1.6;
  margin-bottom: 20px;
}

.dataset-owners {
  align-items: center;
  display: flex;
  flex-wrap: wrap;
  color: #555;
  font-size: 0.9rem;
  line-height: 24px;
  margin-bottom: 16px;
  .contributor-item-wrap {
    display: inline-flex;
    margin-right: 4px;
  }
}

.dataset-corresponding-contributor {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: baseline;
  gap: 4px;
  line-height: 24px;
  p { margin: 0; }
}

.dataset-updated-date {
  color: #555;
  font-size: 0.85rem;
  line-height: 24px;

  a {
    color: $es-primary;
    text-decoration: underline;
    &:hover { color: $es-primary-dark; }
  }
}

.dataset-meta {
  font-size: 0.85rem;
  color: #555;
}

.notebook-button {
  display: inline-block;
  margin: 20px 0 0 12px;
  padding: 9px 20px;
  border: 1px solid $es-primary;
  border-radius: $es-radius-sm;
  color: $es-primary;
  font-weight: 600;
  font-size: 0.85rem;
  line-height: 16px;
  text-transform: uppercase;
  text-decoration: none;
  transition: background-color 0.2s, color 0.2s;

  &:hover,
  &:focus-visible {
    background: $es-primary;
    color: #fff;
  }
}

.get-dataset-button {
  font-weight: 600;
  line-height: 16px;
  font-size: 0.85rem;
  text-transform: uppercase;
  background-color: $es-cta;
  border-radius: $es-radius-sm;
  margin-top: 20px;

  &:focus,
  &:hover { background-color: $es-cta-hover !important; }
  .svg-icon { margin-right: 8px; }
}

.header-link {
  color: variables.$purple_2;
  font-size: 0.85rem;
  font-weight: 600;
  line-height: 16px;
  text-decoration: none;
  &:hover { color: $es-primary; }
  .header-link-icon {
    height: 10px;
    width: 10px;
    margin-right: 4px;
  }
}

.contributors-button {
  height: 16px;
  width: 16px;
  border-radius: 2px;
  border: none;
  background-color: $es-border;
  margin: 0 6px;
  cursor: pointer;
  &:focus { background-color: #b6b7ba; }
  .button-text { position: relative; bottom: 5px; }
}

.requested-label {
  font-size: 1rem;
  font-weight: 700;
  margin-top: 32px;
}
</style>
