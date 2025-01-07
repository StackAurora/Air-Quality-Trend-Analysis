import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import GlassPanel from '../common/GlassPanel'
import DarkInputField from '../common/DarkInputField'
import AuroraButton from '../common/AuroraButton'
import GlowyKpi from '../common/GlowyKpi'
import { ComparisonIndividualCharts, ComparisonCombinedChart } from '../charts/ComparisonChart'
import { fmtPM } from '../../utils/formatters'
import ValidationModal from '../common/ValidationModal'

export default function ComparisonTab({ cmpInput, setCmpInput, cmpDays, setCmpDays, doCompare, cmpLoading, cmpRes, cmpChartData, cmpCombined, setCmpCombined, cmpCombinedData, cmpCities, agentOut, userPlan }) {
  const [showValidationModal, setShowValidationModal] = useState(false)
  const [validationData, setValidationData] = useState({})

  const getMaxDays = (plan) => {
    const limits = {
      free: 7,
      pro: 30,
      enterprise: 90
    }
    return limits[plan?.toLowerCase()] || limits.free
  }

  const handleDaysChange = (value) => {
    const maxAllowed = getMaxDays(userPlan)
    const newValue = +value

    if (newValue > maxAllowed) {
      setValidationData({
        currentValue: newValue,
        maxValue: maxAllowed,
        plan: userPlan,
        fieldName: 'Analysis Period (days)'
      })
      setShowValidationModal(true)
      return
    }

    setCmpDays(newValue)
  }
  const [reportLoading, setReportLoading] = useState(false)
  const navigate = useNavigate()
  return (
    <GlassPanel
      title="City Comparison Analysis"
      index={1}
