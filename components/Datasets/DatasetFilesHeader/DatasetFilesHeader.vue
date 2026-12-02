<template>
  <div class="files-header">
    <nav class="file-path" aria-label="File path">
      <span
        v-for="segment in visibleSegments"
        :key="segment.collapsed ? 'collapsed' : `${segment.name}-${segment.id}`"
        class="path-segment"
        :class="{'is-current': !segment.collapsed && segment.id === segmentedPath.length - 1}"
      >
        <template v-if="segment.collapsed">
          <el-dropdown trigger="click" @command="handleNavigateBreadcrumb">
            <button type="button" class="collapsed-toggle" aria-label="Show hidden folders">…</button>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item
                  v-for="{name, id} in collapsedSegments"
                  :key="`${name}-${id}`"
                  :command="id"
                >
                  {{ name }}
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
          <span class="path-separator">/</span>
        </template>
        <template v-else-if="segment.id !== segmentedPath.length - 1">
          <a
            href="#"
            class="segment-name"
            @mouseenter="showFullName($event, segment.name)"
            @mouseleave="hideFullName"
            @click.prevent="handleNavigateBreadcrumb(segment.id)"
          >{{ segment.name }}</a>
          <span class="path-separator">/</span>
        </template>
        <strong
          v-else
          class="segment-name"
          @mouseenter="showFullName($event, segment.name)"
          @mouseleave="hideFullName"
        >{{ segment.name }}</strong>
      </span>
      <!-- One shared tooltip, pointed at whichever truncated name is hovered -->
      <el-tooltip
        :visible="isFullNameVisible"
        :virtual-ref="fullNameTarget"
        virtual-triggering
        placement="top"
      >
        <template #content>
          <span class="full-name">{{ fullNameText }}</span>
        </template>
      </el-tooltip>
    </nav>
    <div class="file-count">
      <span class="file-count-message">{{ fileCountMessage }}</span>
      <bf-button
        v-if="showLoadMore"
        class="load-more-button"
        @click="loadMoreFiles"
      >
        Load More
      </bf-button>
      <bf-button
        v-if="showOpenViewer"
        class="open-viewer-button"
        @click="openViewer"
      >
        Open Viewer
      </bf-button>
    </div>
  </div>
</template>

<script>
import BfButton from '~/components/Shared/BfButton/BfButton.vue'

const ROOT_PATH_NAME = 'Root Directory'
// Paths deeper than this collapse their middle folders into a dropdown
const MAX_VISIBLE_SEGMENTS = 4
// Folders kept visible at the end of a collapsed path (parent + current)
const TRAILING_VISIBLE_SEGMENTS = 2
// Load More is switched off for now; folders show the first page only
const IS_LOAD_MORE_ENABLED = false

export default {
  name: 'DatasetFilesHeader',

  components: {
    BfButton
  },

  props: {
    directoryPath: {
      type: String,
      default: ''
    },
    totalFileCount: {
      type: Number,
      default: 0
    },
    limit: {
      type: Number,
      default: 100
    },
    loadedFileCount: {
      type: Number,
      default: 0
    },
    showOpenViewer: {
      type: Boolean,
      default: false
    }
  },

  data() {
    return {
      fullNameTarget: null,
      fullNameText: '',
      isFullNameVisible: false
    }
  },

  computed: {
    fileCountMessage() {
      return `1 - ${this.loadedFileCount} of ${this.totalFileCount} files`
    },
    showLoadMore() {
      return IS_LOAD_MORE_ENABLED && this.totalFileCount > this.limit && this.loadedFileCount !== this.totalFileCount
    },
    segmentedPath() {
      let path = []
      if (this.directoryPath === '') {
        path = [{name: ROOT_PATH_NAME, id: 0}]
      } else {
        path = [{name: ROOT_PATH_NAME, id: 0}]
        let segmentIndex = 1
        this.directoryPath.split('/').forEach((segment) => {
          path.push({name: segment, id: segmentIndex})
          segmentIndex++
        })
      }
      return path
    },
    isPathCollapsed() {
      return this.segmentedPath.length > MAX_VISIBLE_SEGMENTS
    },
    collapsedSegments() {
      return this.isPathCollapsed
        ? this.segmentedPath.slice(1, -TRAILING_VISIBLE_SEGMENTS)
        : []
    },
    visibleSegments() {
      if (!this.isPathCollapsed) {
        return this.segmentedPath
      }
      return [
        this.segmentedPath[0],
        {collapsed: true},
        ...this.segmentedPath.slice(-TRAILING_VISIBLE_SEGMENTS)
      ]
    }
  },

  watch: {
    // The hovered name is removed on navigation, so mouseleave never fires
    directoryPath() {
      this.hideFullName()
    }
  },

  methods: {
    /**
     * Shows the full folder name in a tooltip, only when it is truncated
     */
    showFullName(event, name) {
      const nameElement = event.currentTarget
      if (nameElement.scrollWidth <= nameElement.clientWidth) {
        this.hideFullName()
        return
      }
      this.fullNameTarget = nameElement
      this.fullNameText = name
      this.isFullNameVisible = true
    },

    hideFullName() {
      this.isFullNameVisible = false
    },

    handleNavigateBreadcrumb(segmentId) {
      // rebuild the directoryPath and remove 'Root Directory/' from the start
      let rebuiltPath = this.segmentedPath
        .slice(0, segmentId+1)
        .map(segment => segment.name)
        .join('/')

      if (rebuiltPath.startsWith('Root Directory/')) {
        rebuiltPath = rebuiltPath.replace(/^Root Directory\/?/, '')
      } else if (rebuiltPath === 'Root Directory') {
        rebuiltPath = ''
      }
      this.$emit('navigate-breadcrumb', rebuiltPath)
    },

    /**
     * Loads more dataset files in table
     */
    loadMoreFiles() {
      this.$emit('load-more-files')
    },

    /**
     * Opens the timeseries viewer for the folder's MEF recording
     */
    openViewer() {
      this.$emit('open-viewer')
    }
  }
}
</script>

<style lang="scss" scoped>
.files-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px 24px;
  margin-bottom: 16px;
}

.file-path {
  flex: 1 1 320px;
  min-width: 0;
  display: flex;
  align-items: center;
  line-height: 1.4;
  white-space: nowrap;
}

.path-segment {
  display: inline-flex;
  align-items: center;
  flex: 0 0 auto;
  min-width: 0;

  &.is-current {
    flex: 1 1 auto;
  }

  a {
    color: $es-primary-color;
    text-decoration: none;

    &:hover {
      text-decoration: underline;
    }
  }
}

.segment-name {
  display: inline-block;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}

a.segment-name {
  max-width: 180px;
}

.full-name {
  display: inline-block;
  max-width: 480px;
  word-break: break-all;
}

.collapsed-toggle {
  padding: 0 6px;
  border: 1px solid $lineColor1;
  border-radius: 4px;
  background: none;
  color: $es-primary-color;
  font: inherit;
  line-height: 1.2;
  cursor: pointer;

  &:hover {
    background: $background;
  }
}

.path-separator {
  margin: 0 8px;
  color: $lightGrey;
}

.file-count {
  flex: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 16px;
  white-space: nowrap;
}

.file-count-message {
  font-size: 14px;
  color: $mediumGrey;
}

.load-more-button,
.open-viewer-button {
  min-width: 0;
  margin: 0;
  white-space: nowrap;
}
</style>
