<script setup>
import { propOr } from 'ramda'
import { InfoFilled } from '@element-plus/icons-vue'

const props = defineProps({
  currentVersion: {
    type: Number,
    default: 1
  },
  datasetDetails: {
    type: Object,
    default: () => {}
  },
  isTombStone: {
    type: Boolean,
    default: false
  }

})

/**
 * Copy to show in the message
 * depeneding on whether the user is
 * on the tombstone page or not
 * @returns {String}
 */
const messageCopy = computed(() => {
  return props.isTombStone ? 'You are attempting to view' : 'You are viewing'
})

/**
 * Get formatted embargoed date
 * @return {String}
 */
const embargoedReleaseDate = computed(()=> {
  const date = propOr('', 'embargoReleaseDate', props.datasetDetails)
  return useFormatCalendarDate(date)
})

</script>

<template>
  <div
    class="version-message"
    :class="{ 'is-embargoed': datasetDetails.embargo }"
    role="status"
  >
    <el-icon :size="18" class="version-message-icon"><InfoFilled /></el-icon>
    <p v-if="!datasetDetails.embargo" class="version-message-content">
      {{ messageCopy }} version {{ currentVersion }} of this dataset. A
      <nuxt-link
        :to="{
          name: 'datasets-datasetId',
          params: {
            datasetId: datasetDetails.id
          }
        }"
      >
        more recent version
      </nuxt-link>
      is available.
    </p>
    <p v-else class="version-message-content">
      This dataset is under embargo and will be made publicly available on
      {{ embargoedReleaseDate }}
    </p>
  </div>
</template>

<style lang="scss" scoped>
// Floats centred below the header. The embargo notice stays on screen while scrolling.
.version-message {
  position: absolute;
  top: 112px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 10;
  display: flex;
  align-items: flex-start;
  gap: 10px;
  box-sizing: border-box;
  width: min(550px, calc(100% - 32px));
  padding: 12px 16px;
  background: $es-primary-tint;
  border: 1px solid $es-border;
  border-left: 4px solid $es-teal;
  border-radius: $es-radius-sm;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  color: $text-color;

  &.is-embargoed {
    position: fixed;
    z-index: 2000;
    width: min(600px, calc(100% - 32px));
  }
}

.version-message-icon {
  flex-shrink: 0;
  margin-top: 1px;
  color: $es-teal;
}

.version-message-content {
  margin: 0;
  font-size: 0.9rem;
  line-height: 1.5;
}

a {
  /* Removes the underlined space at the end */
  /* of the nuxt link to the latest version */
  display: inline-block;
  color: $es-primary;
  font-weight: 600;
  text-decoration: underline;
}
</style>
