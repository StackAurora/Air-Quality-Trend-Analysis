import { useEffect, useRef } from 'react'
import DarkInputField from '../common/DarkInputField'
import AuroraButton from '../common/AuroraButton'
import ChatMessage from './ChatMessage'
import { fmtPM } from '../../utils/formatters'

function prettyStep(step, idx) {
  const { name, arguments: args = {} } = step || {};
  const parts = [];
  if (args.city) parts.push(`city: ${args.city}`);
  if (Array.isArray(args.cities)) parts.push(`cities: ${args.cities.join(", ")}`);
  if (args.days != null) parts.push(`days: ${args.days}`);
  if (args.horizonDays != null) parts.push(`horizon: ${args.horizonDays}d`);
  if (args.trainDays != null) parts.push(`train: ${args.trainDays}d`);
  return (
    <div key={idx} className="flex items-center gap-2 py-1">
      <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-200">
        {idx + 1}
      </span>
      <span className="text-amber-100 font-medium">{name}</span>
      {parts.length > 0 && (
        <span className="text-amber-200/80 text-sm">({parts.join(" • ")})</span>
      )}
    </div>
  );
}

export default function ChatInterface({ prompt, setPrompt, plan, agentOut, agentLoading, doAgentPlan, doAgentExecute }) {
  const messagesEndRef = useRef(null)

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [agentOut, plan])

  // Derive actionable steps *safely*
  const rawSteps = Array.isArray(plan?.plan) ? plan.plan.filter(Boolean) : []
  const actionableSteps = rawSteps.filter(isActionableStep)

  // Debug logging
  useEffect(() => {
    if (plan) {
      console.log('=== PLAN DEBUG ===')
      console.log('Full plan object:', JSON.stringify(plan, null, 2))
      console.log('plan.plan exists:', !!plan.plan)
      console.log('plan.plan is array:', Array.isArray(plan.plan))
      console.log('plan.plan length:', plan.plan?.length)
      console.log('actionableSteps length:', actionableSteps.length)
      console.log('plan.irrelevant:', plan.irrelevant)
      console.log('plan.reason:', plan.reason)
      console.log('plan.notes:', plan.notes)
      console.log('==================')
    }
