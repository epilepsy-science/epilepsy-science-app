// Dataset proposals go to Pennsieve's publishing service (api2), as the
// signed-in visitor, the same way pennsieve-app's proposalStore sends them.
import { api2 } from '~/services/pennsieveApi'

// surveyAnswers maps a repository question id to its answer
export const createEmptyProposal = () => ({
  datasetName: '',
  datasetDescription: '',
  surveyAnswers: {},
})

export function useDatasetProposal() {
  const runtimeConfig = useRuntimeConfig()

  // The Epilepsy.Science repository with its questions, or null when the
  // publishing service doesn't list it
  const fetchProposalRepository = async () => {
    const repositoryNodeId = runtimeConfig.public.proposal_repository_node_id
    if (!repositoryNodeId) throw new Error('PENNSIEVE_PROPOSAL_REPOSITORY_NODE_ID is not set')
    // The Go backend encodes an empty list as null
    const repositories = (await api2('/publishing/repositories')) ?? []
    return repositories.find((repository) => repository.organizationNodeId === repositoryNodeId) ?? null
  }

  // Creates the proposal as a draft, then submits it. A failed submit after
  // the draft exists throws with isDraftSaved, so the caller doesn't create a
  // duplicate by retrying.
  const submitProposal = async (proposal, repository) => {
    const survey = (repository.questions ?? [])
      .map((question) => ({
        questionId: question.id,
        response: (proposal.surveyAnswers[question.id] ?? '').trim(),
      }))
      .filter((surveyAnswer) => surveyAnswer.response)

    const draftProposal = await api2('/publishing/proposal', {
      method: 'POST',
      body: {
        name: proposal.datasetName.trim(),
        description: proposal.datasetDescription.trim(),
        organizationNodeId: repository.organizationNodeId,
        survey,
      },
    })

    try {
      return await api2(`/publishing/proposal/submit?node_id=${draftProposal.nodeId}`, { method: 'POST' })
    } catch (submitError) {
      submitError.isDraftSaved = true
      throw submitError
    }
  }

  // Where the visitor can follow, edit or withdraw their proposals
  const proposalsInPennsieveUrl = `${runtimeConfig.public.workspace_app_host.replace(/\/+$/, '')}/my-workspace/publishing`

  return { fetchProposalRepository, submitProposal, proposalsInPennsieveUrl }
}
