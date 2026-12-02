<template>
  <div class="dataset-proposal-page">
    <div class="body-wrapper">
      <section v-if="submissionResult" class="submission-result">
        <el-icon class="submission-result-icon" :class="submissionResult">
          <CircleCheckFilled v-if="submissionResult === 'submitted'" />
          <WarningFilled v-else />
        </el-icon>
        <h1>{{ submissionResult === 'submitted' ? 'Proposal submitted' : 'Proposal saved as a draft' }}</h1>
        <p v-if="submissionResult === 'submitted'">
          Thank you! Our team will review your proposal and follow up by email.
          You can follow its status, or withdraw it, from your proposals in Pennsieve.
        </p>
        <p v-else>
          Your proposal was saved to your Pennsieve account, but it could not be submitted.
          Open it from your proposals in Pennsieve to check it and submit it there.
        </p>
        <div class="submission-result-actions">
          <el-button @click="router.push('/')">Back to home</el-button>
          <a :href="proposalsInPennsieveUrl" target="_blank" rel="noopener" class="el-button el-button--primary">
            View my proposals in Pennsieve
          </a>
        </div>
      </section>

      <template v-else>
        <header class="page-header">
          <h1>Propose a Dataset</h1>
          <p class="page-intro">
            Tell us about the dataset you would like to contribute to Epilepsy.Science.
            Our team will review your proposal and follow up by email.
          </p>
          <p class="required-legend">
            Fields marked with <span class="required-marker" aria-hidden="true">*</span> are required.
          </p>
        </header>

        <div class="progress-card">
          <div class="progress-label">
            <span>Proposal progress</span>
            <span class="progress-count">{{ completedFieldCount }} of {{ requiredFieldValues.length }} completed</span>
          </div>
          <el-progress
            :percentage="completionPercentage"
            :stroke-width="10"
            :show-text="false"
            :status="isProposalComplete ? 'success' : undefined"
          />
        </div>

        <el-form
          ref="proposalFormRef"
          :model="proposalForm"
          :rules="proposalFormRules"
          label-position="top"
          class="proposal-form"
          @submit.prevent
        >
          <section class="form-section">
            <h2 class="section-title">
              Dataset Name <span class="required-marker">*</span>
              <el-icon v-if="isFilled(proposalForm.datasetName)" class="section-check"><CircleCheckFilled /></el-icon>
            </h2>
            <p class="section-description">Provide a clear, descriptive name for your dataset</p>
            <el-form-item prop="datasetName" label="Dataset Name" class="hidden-label">
              <el-input
                v-model="proposalForm.datasetName"
                placeholder="e.g: Neural Activity in Visual Cortex During Object Recognition"
                maxlength="255"
              />
            </el-form-item>
          </section>

          <section class="form-section">
            <h2 class="section-title">
              Dataset Description <span class="required-marker">*</span>
              <el-icon v-if="isFilled(proposalForm.datasetDescription)" class="section-check"><CircleCheckFilled /></el-icon>
            </h2>
            <p class="section-description">
              Provide a detailed description of your dataset including methodology, objectives, and relevance
            </p>
            <el-form-item prop="datasetDescription" label="Dataset Description" class="hidden-label">
              <el-input
                v-model="proposalForm.datasetDescription"
                type="textarea"
                :autosize="{ minRows: 5, maxRows: 12 }"
                placeholder="Provide a detailed description of your dataset including methodology, objectives, and relevance to the repository..."
              />
            </el-form-item>
          </section>

          <section class="form-section">
            <h2 class="section-title">
              Repository Requirements <span class="required-marker">*</span>
              <el-icon v-if="repositoryQuestions.length && areQuestionsAnswered" class="section-check">
                <CircleCheckFilled />
              </el-icon>
            </h2>
            <p class="section-description">Answer the following questions specific to Epilepsy.Science</p>

            <el-skeleton v-if="repositoryStatus === 'idle' || repositoryStatus === 'pending'" :rows="4" animated class="questions-state" />
            <el-alert
              v-else-if="repositoryError"
              title="We couldn't load the repository questions."
              type="error"
              show-icon
              :closable="false"
              class="questions-state"
            >
              <el-button size="small" @click="refreshRepository()">Try again</el-button>
            </el-alert>
            <el-alert
              v-else-if="!proposalRepository"
              title="Dataset proposals aren't available right now. Please try again later."
              type="warning"
              show-icon
              :closable="false"
              class="questions-state"
            />
            <template v-else>
              <el-form-item
                v-for="question in repositoryQuestions"
                :key="question.id"
                :prop="`surveyAnswers.${question.id}`"
                :label="question.question"
                :rules="[requiredRule('This answer')]"
              >
                <el-input
                  v-model="proposalForm.surveyAnswers[question.id]"
                  type="textarea"
                  :autosize="{ minRows: 2, maxRows: 6 }"
                  placeholder="Please provide your answer..."
                />
              </el-form-item>
            </template>
          </section>

          <p v-if="!isProposalComplete" class="completion-note">
            <el-icon><InfoFilled /></el-icon>
            Complete all required fields to continue
          </p>

          <div class="form-actions">
            <el-button @click="onCancel">Cancel</el-button>
            <el-button
              type="primary"
              :disabled="!isProposalComplete"
              :loading="isSubmitting"
              @click="onSubmitProposal"
            >
              Submit Proposal
            </el-button>
          </div>
        </el-form>
      </template>
    </div>
  </div>
</template>

<script setup lang="ts">
import type { FormInstance, FormRules } from 'element-plus'
import { ElMessage, ElMessageBox } from 'element-plus'
import { CircleCheckFilled, InfoFilled, WarningFilled } from '@element-plus/icons-vue'
import { createEmptyProposal, useDatasetProposal } from '~/composables/useDatasetProposal'
import { useVisitorStore } from '~/store/visitor'

type RepositoryQuestion = { id: number | string; question: string }
type ProposalRepository = { organizationNodeId: string; displayName: string; questions?: RepositoryQuestion[] }
type ProposalForm = { datasetName: string; datasetDescription: string; surveyAnswers: Record<string, string> }

// Proposals come from a signed-in Pennsieve account
definePageMeta({ middleware: 'visitor' })

useHead({ title: 'Propose a Dataset - Epilepsy.Science' })

const router = useRouter()
const visitor = useVisitorStore()
const { fetchProposalRepository, submitProposal, proposalsInPennsieveUrl } = useDatasetProposal()

// The questions come from the repository, so they match what the publishing
// service checks on submit. Client only: the call needs the visitor's token.
const {
  data: proposalRepository,
  status: repositoryStatus,
  error: repositoryError,
  refresh: refreshRepository,
} = useAsyncData<ProposalRepository | null>('proposal-repository', fetchProposalRepository, { server: false })

const repositoryQuestions = computed(() => proposalRepository.value?.questions ?? [])

const proposalFormRef = ref<FormInstance>()
const proposalForm = reactive<ProposalForm>(createEmptyProposal())

const requiredRule = (fieldName: string) => ({
  required: true,
  whitespace: true,
  message: `${fieldName} is required`,
  trigger: 'blur',
})
const proposalFormRules: FormRules = {
  datasetName: [requiredRule('Dataset name')],
  datasetDescription: [requiredRule('Dataset description')],
}

const isFilled = (value?: string) => (value ?? '').trim().length > 0

const answerFor = (question: RepositoryQuestion) => proposalForm.surveyAnswers[question.id] ?? ''
const areQuestionsAnswered = computed(() => repositoryQuestions.value.every((question) => isFilled(answerFor(question))))

const requiredFieldValues = computed(() => [
  proposalForm.datasetName,
  proposalForm.datasetDescription,
  ...repositoryQuestions.value.map(answerFor),
])
const completedFieldCount = computed(() => requiredFieldValues.value.filter(isFilled).length)
const completionPercentage = computed(() =>
  Math.round((completedFieldCount.value / requiredFieldValues.value.length) * 100)
)
const isProposalComplete = computed(
  () => Boolean(proposalRepository.value) && completedFieldCount.value === requiredFieldValues.value.length
)
const hasAnyAnswer = computed(() =>
  [proposalForm.datasetName, proposalForm.datasetDescription, ...Object.values(proposalForm.surveyAnswers)].some(isFilled)
)

const onCancel = async () => {
  if (hasAnyAnswer.value) {
    const shouldLeave = await ElMessageBox.confirm(
      'Your answers will be lost. Leave this page?',
      'Discard proposal?',
      { confirmButtonText: 'Leave', cancelButtonText: 'Stay', type: 'warning' }
    ).then(() => true).catch(() => false)
    if (!shouldLeave) return
  }
  router.push('/')
}

const isSubmitting = ref(false)
// 'submitted', or 'draftOnly' when the draft reached Pennsieve but submitting it failed
const submissionResult = ref<'submitted' | 'draftOnly' | null>(null)

const resetProposal = () => {
  Object.assign(proposalForm, createEmptyProposal())
}

// The publishing service sends errors with an empty body, so the status code is all there is
const submitErrorMessage = (submitError: { status?: number }) => {
  if (!submitError?.status) return 'We couldn\'t reach Pennsieve. Check your connection and try again.'
  if (submitError.status === 401 || submitError.status === 403) {
    return 'Your sign-in has expired. Sign in again in another tab, then submit again from here.'
  }
  return 'Something went wrong submitting your proposal. Please try again.'
}

const onSubmitProposal = async () => {
  const isFormValid = await proposalFormRef.value?.validate().catch(() => false)
  if (!isFormValid || !proposalRepository.value) return

  const visitorProfile = (visitor.profile ?? {}) as { firstName?: string; lastName?: string; email?: string }
  const visitorName = [visitorProfile.firstName, visitorProfile.lastName].filter(Boolean).join(' ')
  const visitorLabel = visitorName ? `${visitorName} (${visitorProfile.email})` : visitorProfile.email
  const isConfirmed = await ElMessageBox.confirm(
    `This proposal will be submitted from your Pennsieve account, ${visitorLabel}. Our team will follow up by email.`,
    'Submit proposal?',
    { confirmButtonText: 'Submit', cancelButtonText: 'Back', type: 'info' }
  ).then(() => true).catch(() => false)
  if (!isConfirmed) return

  isSubmitting.value = true
  try {
    await submitProposal(proposalForm, proposalRepository.value)
    resetProposal()
    submissionResult.value = 'submitted'
  } catch (submitError: any) {
    if (submitError?.isDraftSaved) {
      // Retrying here would create a second proposal; it's finished in Pennsieve instead
      resetProposal()
      submissionResult.value = 'draftOnly'
    } else {
      ElMessage({ message: submitErrorMessage(submitError), type: 'error', duration: 6000 })
    }
  } finally {
    isSubmitting.value = false
  }
  if (submissionResult.value) window.scrollTo({ top: 0 })
}
</script>

<style scoped lang="scss">
.dataset-proposal-page {
  max-width: 800px;
  margin: 0 auto;

  .body-wrapper {
    padding-inline: 16px;
    margin-block: 40px;

    @media (min-width: 768px) {
      padding-inline: 32px;
      margin-block: 64px;
    }
  }
}

.page-header {
  text-align: center;
  margin-bottom: 32px;

  h1 {
    color: $es-primary-color;
    margin-bottom: 12px;
  }

  .page-intro {
    color: $text-color;
    line-height: 1.5;
  }

  .required-legend {
    color: $mediumGrey;
    font-size: 0.9rem;
    margin: 0;
  }
}

.required-marker {
  color: $danger;
}

.progress-card {
  position: sticky;
  top: 0;
  z-index: 2;
  background: $white;
  border: 1px solid $lineColor1;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 24px;

  .progress-label {
    display: flex;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 4px;
    font-weight: 500;
    margin-bottom: 8px;
  }

  .progress-count {
    color: $mediumGrey;
    font-weight: 400;
  }
}

.form-section {
  border: 1px solid $lineColor1;
  border-radius: 8px;
  padding: 20px 16px 4px;
  margin-bottom: 24px;
  background: $white;

  @media (min-width: 768px) {
    padding: 24px 24px 8px;
  }

  .section-title {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 1.25rem;
    font-weight: 500;
    margin: 0 0 4px;
  }

  .section-check {
    color: $success;
    margin-left: auto;
  }

  .section-description {
    color: $mediumGrey;
    margin: 0 0 16px;
  }

  // The section heading already labels single-field sections; keep the label for screen readers only
  .hidden-label :deep(.el-form-item__label) {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
  }
}

.questions-state {
  margin-bottom: 20px;

  .el-button {
    margin-top: 8px;
  }
}

.submission-result {
  text-align: center;
  border: 1px solid $lineColor1;
  border-radius: 8px;
  background: $white;
  padding: 32px 16px;

  @media (min-width: 768px) {
    padding: 48px 32px;
  }

  h1 {
    color: $es-primary-color;
    margin: 12px 0;
  }

  p {
    color: $text-color;
    line-height: 1.5;
    margin: 0 auto 24px;
    max-width: 560px;
  }

  .submission-result-icon {
    font-size: 48px;

    &.submitted {
      color: $success;
    }

    &.draftOnly {
      color: $warning;
    }
  }

  .submission-result-actions {
    display: flex;
    flex-direction: column-reverse;
    gap: 12px;
    justify-content: center;

    .el-button {
      margin-left: 0;
      text-decoration: none;
    }

    @media (min-width: 768px) {
      flex-direction: row;
    }
  }
}

.completion-note {
  display: flex;
  align-items: center;
  gap: 6px;
  color: $mediumGrey;
  margin: 0 0 16px;
}

.form-actions {
  display: flex;
  flex-direction: column-reverse;
  gap: 12px;

  .el-button {
    margin-left: 0;
    width: 100%;
  }

  @media (min-width: 768px) {
    flex-direction: row;
    justify-content: flex-end;

    .el-button {
      width: auto;
    }
  }
}
</style>
